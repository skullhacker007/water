import React from 'react';
import { render } from '@testing-library/react-native';
import { RiverWater } from '@components/water/RiverWater';
import * as responsive from '@ui/responsive';
import { ThemeProvider } from '@ui/theme';

const makeMetrics = (width: number, height: number): responsive.ResponsiveMetrics => ({
  width,
  height,
  isCompact: width < 375,
  isTablet: width >= 768,
  isLandscape: width > height,
  horizontalPadding: 20,
  maxContentWidth: 520,
  ringSize: 168,
  scale: size => size,
});

describe('RiverWater responsive visibility', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('renders river water and fish on mid screens', async () => {
    jest
      .spyOn(responsive, 'useResponsive')
      .mockReturnValue(makeMetrics(360, 640));

    const { getByTestId } = await render(
      <ThemeProvider>
        <RiverWater />
      </ThemeProvider>,
    );

    expect(getByTestId('river-water-footer')).toBeTruthy();
  });

  it('renders river water and fish on large screens', async () => {
    jest
      .spyOn(responsive, 'useResponsive')
      .mockReturnValue(makeMetrics(800, 1024));

    const { getByTestId } = await render(
      <ThemeProvider>
        <RiverWater />
      </ThemeProvider>,
    );

    expect(getByTestId('river-water-footer')).toBeTruthy();
  });

  it('does not render on smaller screens', async () => {
    jest
      .spyOn(responsive, 'useResponsive')
      .mockReturnValue(makeMetrics(320, 568));

    const { queryByTestId } = await render(
      <ThemeProvider>
        <RiverWater />
      </ThemeProvider>,
    );

    expect(queryByTestId('river-water-footer')).toBeNull();
  });
});
