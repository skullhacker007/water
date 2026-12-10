import React from 'react';
import { fireEvent, render, waitFor } from '@testing-library/react-native';
import { AppRoot, createContainer } from '@app';
import { useAppStore } from '@store';

jest.mock('react-native-safe-area-context', () => {
  const actual = jest.requireActual('react-native-safe-area-context');
  const mockReact = require('react');
  return {
    ...actual,
    SafeAreaProvider: ({ children }: { children: React.ReactNode }) =>
      mockReact.createElement(
        actual.SafeAreaProvider,
        {
          initialMetrics: {
            frame: { x: 0, y: 0, width: 390, height: 844 },
            insets: { top: 0, left: 0, right: 0, bottom: 0 },
          },
        },
        children,
      ),
  };
});

describe('AppRoot', () => {
  beforeEach(() => {
    useAppStore.getState().resetSession();
  });

  test('shows splash screen initially, then authentication, then onboarding', async () => {
    const container = createContainer({ platformOs: 'android' });
    const { getByText, getByTestId } = await render(
      <AppRoot container={container} splashDurationMs={50} />,
    );

    expect(getByText('Smart Hydration & Routine')).toBeTruthy();

    await waitFor(() => {
      expect(getByText('Sign In to Water')).toBeTruthy();
    });

    await fireEvent.press(getByTestId('auth-skip-button'));

    await waitFor(() => {
      expect(getByText('Welcome to Water')).toBeTruthy();
    });
  });
});
