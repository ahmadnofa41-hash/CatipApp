# Responsive Design Solution

## Problem
ActionSheet button "Batal" terhalang navigasi Android karena tidak ada handling untuk:
- Perbedaan ukuran layar (DPI)
- Perbedaan platform (iOS vs Android)
- Safe area navigation bar

## Solution

### 1. Responsive Utilities (`utils/responsive.ts`)
```typescript
// Screen size detection
SCREEN_SIZES.SMALL   // < 350px width
SCREEN_SIZES.MEDIUM  // 350-400px width  
SCREEN_SIZES.LARGE   // > 400px width

// Platform-specific values
PLATFORM_VALUES.NAVIGATION_BAR_HEIGHT // Android: 48px, iOS: 0px
PLATFORM_VALUES.SAFE_AREA_BOTTOM      // iOS: 34px, Android: 0px

// ActionSheet calculations
getActionSheetDimensions(optionsCount, hasTitle)
```

### 2. Updated ActionSheet Component
- Dynamic height calculation based on screen size
- Platform-specific bottom padding
- Responsive item heights and spacing
- Safe area handling for navigation bars

### 3. Key Improvements
- **Android**: Extra 60px bottom padding untuk navigation bar
- **Small screens**: Reduced padding dan font sizes
- **Dynamic positioning**: ActionSheet tidak pernah overlap dengan navigation
- **Max height**: Maksimal 80% screen height untuk layar kecil

### 4. Usage Example
```typescript
import { SCREEN_SIZES, getResponsivePadding } from '../utils/responsive';

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: SCREEN_SIZES.SMALL ? 15 : 20,
    paddingBottom: Platform.OS === 'android' ? 60 : 40,
  }
});
```

## Benefits
✅ ActionSheet button tidak terhalang navigation bar
✅ Consistent experience across all device sizes
✅ Platform-specific optimizations
✅ Reusable responsive utilities
✅ Better UX untuk semua ukuran layar