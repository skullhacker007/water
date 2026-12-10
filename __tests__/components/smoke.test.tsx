import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ContainerProvider, createContainer } from '@app/container';
import { Button, GlassCounter, Header } from '@components';
import { DashboardScreen } from '@screens/Dashboard';
import { logWater } from '@services/hydration';
import { useAppStore } from '@store';
import { ThemeProvider } from '@ui/theme';

const initialMetrics = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 0, left: 0, right: 0, bottom: 0 },
};

describe('components and Dashboard smoke tests', () => {
  beforeEach(() => {
    useAppStore.getState().resetSession();
  });

  test('Button renders label and handles press', async () => {
    const onPress = jest.fn();
    const { getByText } = await render(
      <ThemeProvider>
        <Button label="Log Glass" onPress={onPress} />
      </ThemeProvider>,
    );
    await fireEvent.press(getByText('Log Glass'));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  test('Header renders title and subtitle', async () => {
    const { getByText } = await render(
      <ThemeProvider>
        <Header title="Today" subtitle="Hydration & Routine" />
      </ThemeProvider>,
    );
    expect(getByText('Today')).toBeTruthy();
    expect(getByText('Hydration & Routine')).toBeTruthy();
  });

  test('GlassCounter renders consumed and goal counts', async () => {
    const { getByText } = await render(
      <ThemeProvider>
        <GlassCounter
          consumedGlasses={3}
          goalGlasses={10}
          totalMl={750}
          goalMl={2500}
        />
      </ThemeProvider>,
    );
    expect(getByText('3 / 10 glasses')).toBeTruthy();
    expect(getByText('750 ml of 2500 ml goal')).toBeTruthy();
  });

  test('DashboardScreen renders empty state and partial state', async () => {
    const container = createContainer({ platformOs: 'android' });
    await container.init();

    const empty = await render(
      <SafeAreaProvider initialMetrics={initialMetrics}>
        <ThemeProvider>
          <ContainerProvider container={container}>
            <DashboardScreen />
          </ContainerProvider>
        </ThemeProvider>
      </SafeAreaProvider>,
    );

    expect(empty.getByText('No water logged yet')).toBeTruthy();
    expect(empty.getByText('0 / 10 glasses')).toBeTruthy();
    expect(empty.queryByText('Undo Last')).toBeNull();

    // Log 500 ml (2 glasses) into the container's repository for partial state
    await logWater(container.waterRepo, { amountMl: 250 });
    await logWater(container.waterRepo, { amountMl: 250 });

    const partial = await render(
      <SafeAreaProvider initialMetrics={initialMetrics}>
        <ThemeProvider>
          <ContainerProvider container={container}>
            <DashboardScreen />
          </ContainerProvider>
        </ThemeProvider>
      </SafeAreaProvider>,
    );

    expect(partial.getByText('2 / 10 glasses')).toBeTruthy();
    expect(partial.getByText('500 ml of 2500 ml goal')).toBeTruthy();
    expect(partial.getByText('Undo Last')).toBeTruthy();
  });
});
