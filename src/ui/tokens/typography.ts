import { Platform } from 'react-native';

export const typography = {
  fontFamily: {
    regular: Platform.select({
      web: 'Plus Jakarta Sans',
      default: 'PlusJakartaSans-Regular',
    }),
    medium: Platform.select({
      web: 'Plus Jakarta Sans',
      default: 'PlusJakartaSans-Medium',
    }),
    semibold: Platform.select({
      web: 'Plus Jakarta Sans',
      default: 'PlusJakartaSans-SemiBold',
    }),
    bold: Platform.select({
      web: 'Plus Jakarta Sans',
      default: 'PlusJakartaSans-Bold',
    }),
    extrabold: Platform.select({
      web: 'Plus Jakarta Sans',
      default: 'PlusJakartaSans-ExtraBold',
    }),
  },
  size: {
    xs: 12,
    sm: 14,
    md: 16,
    lg: 18,
    xl: 22,
    xxl: 28,
  },
  weight: {
    regular: '400' as const,
    medium: '500' as const,
    semibold: '600' as const,
    bold: '700' as const,
  },
} as const;
