import { useWindowDimensions } from 'react-native';

export interface ResponsiveMetrics {
  width: number;
  height: number;
  isCompact: boolean;
  isTablet: boolean;
  isLandscape: boolean;
  horizontalPadding: number;
  maxContentWidth: number;
  ringSize: number;
  scale: (size: number) => number;
}

/**
 * Responsive layout metrics derived from current window dimensions.
 * Ensures clean proportions across compact phones, standard phones, and tablets.
 */
export function useResponsive(): ResponsiveMetrics {
  const { width, height } = useWindowDimensions();
  const isCompact = width < 375;
  const isTablet = width >= 768;
  const isLandscape = width > height;

  const horizontalPadding = isTablet ? 32 : isCompact ? 16 : 20;
  const maxContentWidth = isTablet ? 640 : 520;
  const ringSize = isTablet ? 188 : isCompact ? 148 : 168;

  const baseScale = Math.min(1.18, Math.max(0.88, width / 390));
  const scale = (size: number) => Math.round(size * baseScale);

  return {
    width,
    height,
    isCompact,
    isTablet,
    isLandscape,
    horizontalPadding,
    maxContentWidth,
    ringSize,
    scale,
  };
}
