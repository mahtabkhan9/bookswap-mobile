import { Dimensions, PixelRatio } from 'react-native';

const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get('window');

// Base design dimensions (iPhone 14 Pro reference: 393 x 852)
const BASE_W = 393;
const BASE_H = 852;

/** Scale a width/horizontal value proportionally */
export const wp = (px) => (px / BASE_W) * SCREEN_W;

/** Scale a height/vertical value proportionally */
export const hp = (px) => (px / BASE_H) * SCREEN_H;

/** Scale a font size, clamped to avoid extreme values */
export const fs = (size) => {
  const scaled = (size / BASE_W) * SCREEN_W;
  return Math.round(PixelRatio.roundToNearestPixel(scaled));
};

/** Screen width and height for direct use */
export const SW = SCREEN_W;
export const SH = SCREEN_H;

/** Returns true when the device is a small phone (< 360px wide) */
export const isSmall = SCREEN_W < 360;

/** Returns true when the device is a tablet-sized screen (>= 600px wide) */
export const isTablet = SCREEN_W >= 600;
