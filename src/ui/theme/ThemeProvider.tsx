import React, { createContext, useContext } from 'react';
import { lightTheme, type AppTheme } from './light';

const ThemeContext = createContext<AppTheme>(lightTheme);

/**
 * Provides the crisp white-background, black-text, blue-accent design system.
 */
export const ThemeProvider: React.FC<{
  theme?: AppTheme;
  children: React.ReactNode;
}> = ({ theme, children }) => {
  const resolved = theme ?? lightTheme;
  return (
    <ThemeContext.Provider value={resolved}>{children}</ThemeContext.Provider>
  );
};

export function useTheme(): AppTheme {
  return useContext(ThemeContext);
}
