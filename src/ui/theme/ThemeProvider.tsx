import React, { createContext, useContext } from 'react';
import { useColorScheme } from 'react-native';
import { darkTheme } from './dark';
import { lightTheme, type AppTheme } from './light';

const ThemeContext = createContext<AppTheme>(lightTheme);

export const ThemeProvider: React.FC<{
  theme?: AppTheme;
  children: React.ReactNode;
}> = ({ theme, children }) => {
  const scheme = useColorScheme();
  const resolved = theme ?? (scheme === 'dark' ? darkTheme : lightTheme);
  return (
    <ThemeContext.Provider value={resolved}>{children}</ThemeContext.Provider>
  );
};

export function useTheme(): AppTheme {
  return useContext(ThemeContext);
}
