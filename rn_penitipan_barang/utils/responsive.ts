import { Dimensions, Platform, StatusBar } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

export const SCREEN_SIZES = {
  SMALL: screenWidth < 350,
  MEDIUM: screenWidth >= 350 && screenWidth < 400,
  LARGE: screenWidth >= 400,
};

export const PLATFORM_VALUES = {
  STATUS_BAR_HEIGHT: Platform.OS === 'ios' ? 44 : StatusBar.currentHeight || 24,
  NAVIGATION_BAR_HEIGHT: Platform.OS === 'android' ? 48 : 0,
  SAFE_AREA_BOTTOM: Platform.OS === 'ios' ? 34 : 0,
};

export const getSafeAreaInsets = () => ({
  top: PLATFORM_VALUES.STATUS_BAR_HEIGHT,
  bottom: PLATFORM_VALUES.SAFE_AREA_BOTTOM + PLATFORM_VALUES.NAVIGATION_BAR_HEIGHT,
});

export const getHeaderPadding = () => {
  const baseTop = Platform.OS === 'ios' ? 35 : 40;
  const adjustment = SCREEN_SIZES.SMALL ? -10 : 0;
  return {
    paddingTop: baseTop + adjustment,
    paddingHorizontal: SCREEN_SIZES.SMALL ? 15 : 20,
  };
};

export const getActionSheetDimensions = (optionsCount: number, hasTitle: boolean = false) => {
  const safeArea = getSafeAreaInsets();
  const ITEM_HEIGHT = SCREEN_SIZES.SMALL ? 55 : 60;
  const HEADER_HEIGHT = hasTitle ? (SCREEN_SIZES.SMALL ? 50 : 60) : (SCREEN_SIZES.SMALL ? 15 : 20);
  const CANCEL_HEIGHT = SCREEN_SIZES.SMALL ? 55 : 60;
  const BOTTOM_PADDING = Platform.OS === 'android' ? 15 : (SCREEN_SIZES.SMALL ? 15 : 20);
  const TOP_PADDING = SCREEN_SIZES.SMALL ? 10 : 15;
  
  const totalHeight = HEADER_HEIGHT + (optionsCount * ITEM_HEIGHT) + CANCEL_HEIGHT + BOTTOM_PADDING + TOP_PADDING;
  const maxHeight = screenHeight * 0.5;
  
  return {
    height: Math.min(totalHeight, maxHeight),
    itemHeight: ITEM_HEIGHT,
    bottomPadding: BOTTOM_PADDING,
    safeAreaBottom: Platform.OS === 'android' ? 48 : safeArea.bottom,
  };
};

export const getResponsivePadding = () => ({
  horizontal: SCREEN_SIZES.SMALL ? 15 : 20,
  vertical: SCREEN_SIZES.SMALL ? 10 : 15,
});

export const getResponsiveFontSize = (baseSize: number) => {
  if (SCREEN_SIZES.SMALL) return baseSize - 2;
  if (SCREEN_SIZES.LARGE) return baseSize + 1;
  return baseSize;
};

export const getBottomButtonPadding = () => ({
  paddingHorizontal: SCREEN_SIZES.SMALL ? 15 : 20,
  paddingTop: SCREEN_SIZES.SMALL ? 10 : 15,
  paddingBottom: Platform.OS === 'android' ? (SCREEN_SIZES.SMALL ? 10 : 15) : (SCREEN_SIZES.SMALL ? 20 : 25),
});

export const useDynamicBottomPadding = () => {
  const insets = useSafeAreaInsets();
  const hasNavigationBar = Platform.OS === 'android' && insets.bottom > 0;
  
  return {
    paddingHorizontal: SCREEN_SIZES.SMALL ? 15 : 20,
    paddingTop: SCREEN_SIZES.SMALL ? 10 : 15,
    paddingBottom: hasNavigationBar 
      ? insets.bottom + (SCREEN_SIZES.SMALL ? 10 : 15)
      : Platform.OS === 'android' 
        ? (SCREEN_SIZES.SMALL ? 10 : 15) 
        : (SCREEN_SIZES.SMALL ? 20 : 25),
  };
};