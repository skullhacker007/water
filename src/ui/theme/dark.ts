import { palette, radius, spacing, typography } from '../tokens';
import type { AppTheme } from './light';

export const darkTheme: AppTheme = {
  mode: 'dark',
  colors: {
    background: palette.slate950,
    surface: palette.slate900,
    surfaceMuted: palette.slate800,
    surfaceElevated: palette.slate800,
    border: palette.slate700,
    borderFocus: palette.blue400,
    textPrimary: palette.slate50,
    textSecondary: palette.slate400,
    textInverse: palette.white,
    primary: palette.blue400,
    primaryPressed: palette.blue500,
    primarySoft: palette.blue900,
    primaryText: palette.blue100,
    success: palette.green500,
    successSoft: palette.slate800,
    warning: palette.amber500,
    warningSoft: palette.slate800,
    danger: palette.red500,
    dangerSoft: palette.slate800,
    overlay: palette.overlay,
    shadow: '#000000',
  },
  spacing,
  radius,
  typography,
};
