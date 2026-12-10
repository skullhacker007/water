import { palette, radius, spacing, typography } from '../tokens';

export interface AppTheme {
  mode: 'light' | 'dark';
  colors: {
    background: string;
    surface: string;
    surfaceMuted: string;
    surfaceElevated: string;
    border: string;
    borderFocus: string;
    textPrimary: string;
    textSecondary: string;
    textInverse: string;
    primary: string;
    primaryPressed: string;
    primarySoft: string;
    primaryText: string;
    success: string;
    successSoft: string;
    warning: string;
    warningSoft: string;
    danger: string;
    dangerSoft: string;
    overlay: string;
    shadow: string;
  };
  spacing: typeof spacing;
  radius: typeof radius;
  typography: typeof typography;
}

export const lightTheme: AppTheme = {
  mode: 'light',
  colors: {
    background: palette.white,
    surface: palette.white,
    surfaceMuted: palette.blue50,
    surfaceElevated: palette.white,
    border: palette.slate200,
    borderFocus: palette.blue500,
    textPrimary: palette.black,
    textSecondary: palette.slate500,
    textInverse: palette.white,
    primary: palette.blue500,
    primaryPressed: palette.blue600,
    primarySoft: palette.blue100,
    primaryText: palette.blue700,
    success: palette.green500,
    successSoft: palette.green100,
    warning: palette.amber500,
    warningSoft: palette.amber100,
    danger: palette.red500,
    dangerSoft: palette.red100,
    overlay: palette.overlay,
    shadow: '#002B6B',
  },
  spacing,
  radius,
  typography,
};
