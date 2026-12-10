import { palette, radius, spacing, typography } from '../tokens';

export interface AppTheme {
  mode: 'light' | 'dark';
  colors: {
    background: string;
    surface: string;
    surfaceMuted: string;
    border: string;
    textPrimary: string;
    textSecondary: string;
    textInverse: string;
    primary: string;
    primarySoft: string;
    primaryText: string;
    success: string;
    successSoft: string;
    warning: string;
    warningSoft: string;
    danger: string;
    dangerSoft: string;
    overlay: string;
  };
  spacing: typeof spacing;
  radius: typeof radius;
  typography: typeof typography;
}

export const lightTheme: AppTheme = {
  mode: 'light',
  colors: {
    background: palette.slate50,
    surface: palette.white,
    surfaceMuted: palette.slate100,
    border: palette.slate200,
    textPrimary: palette.slate900,
    textSecondary: palette.slate500,
    textInverse: palette.white,
    primary: palette.blue600,
    primarySoft: palette.blue100,
    primaryText: palette.blue900,
    success: palette.green500,
    successSoft: palette.green100,
    warning: palette.amber500,
    warningSoft: palette.amber100,
    danger: palette.red500,
    dangerSoft: palette.red100,
    overlay: palette.overlay,
  },
  spacing,
  radius,
  typography,
};
