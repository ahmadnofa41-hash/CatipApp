import { View, StyleSheet, Animated, LayoutChangeEvent } from 'react-native';
import { useRef, useState, useEffect } from 'react';
import { useThemeColor } from '../hooks/use-theme-color';

export const SkeletonBox = ({ width, height, style }: any) => {
  const animatedValue = useRef(new Animated.Value(0)).current;
  const [layoutWidth, setLayoutWidth] = useState(0);
  const backgroundColor = useThemeColor({}, 'surfaceSubdued');
  const shimmerColor = useThemeColor({ light: 'rgba(255, 255, 255, 0.4)', dark: 'rgba(255, 255, 255, 0.1)' }, 'background');

  useEffect(() => {
    Animated.loop(
      Animated.timing(animatedValue, {
        toValue: 1,
        duration: 1200, // Durasi 1.2 detik untuk shimmer dari kiri ke kanan
        useNativeDriver: true,
      })
    ).start();
  }, [animatedValue]);

  // Translasikan efek shimmer dari kiri (di luar kotak) ke kanan (di luar kotak)
  const translateX = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [-layoutWidth || -300, layoutWidth || 300],
  });

  const onLayout = (event: LayoutChangeEvent) => {
    setLayoutWidth(event.nativeEvent.layout.width);
  };

  return (
    <View
      onLayout={onLayout}
      style={[
        styles.skeletonContainer,
        { width, height, backgroundColor },
        style,
      ]}
    >
      <Animated.View
        style={[
          StyleSheet.absoluteFillObject,
          styles.shimmerEffect,
          { 
            backgroundColor: shimmerColor,
            transform: [{ translateX }] 
          },
        ]}
      />
    </View>
  );
};

export const SkeletonMenuGrid = () => (
  <View style={styles.menuGridContainer}>
    <View style={styles.menuGrid}>
      {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
        <View key={i} style={styles.menuItem}>
          <SkeletonBox width={60} height={60} style={styles.menuIcon} />
          <SkeletonBox width={80} height={12} style={{ marginTop: 8 }} />
        </View>
      ))}
    </View>
  </View>
);

export const SkeletonCard = () => {
  const backgroundColor = useThemeColor({}, 'surface');
  const borderColor = useThemeColor({}, 'border');
  return (
    <View style={[styles.productCard, { backgroundColor, borderColor }]}>
      <SkeletonBox width="100%" height={140} style={{ borderTopLeftRadius: 8, borderTopRightRadius: 8 }} />
      <View style={{ padding: 12 }}>
        <SkeletonBox width="80%" height={12} style={{ marginBottom: 8 }} />
        <SkeletonBox width="50%" height={16} style={{ marginBottom: 6 }} />
        <SkeletonBox width={60} height={20} style={{ marginBottom: 6, borderRadius: 4 }} />
        <SkeletonBox width="40%" height={10} />
      </View>
    </View>
  );
};

export const SkeletonListItem = () => {
  const backgroundColor = useThemeColor({}, 'surface');
  return (
    <View style={[styles.listItem, { backgroundColor }]}>
      <SkeletonBox width={44} height={44} style={{ borderRadius: 12 }} />
      <View style={{ flex: 1, marginLeft: 12 }}>
        <SkeletonBox width="60%" height={16} style={{ marginBottom: 8 }} />
        <SkeletonBox width="40%" height={12} />
      </View>
    </View>
  );
};

// Admin Card Skeleton - matches the actual admin card layout
export const SkeletonAdminCard = () => {
  const backgroundColor = useThemeColor({}, 'surface');
  const borderColor = useThemeColor({}, 'border');
  return (
    <View style={[styles.adminCard, { backgroundColor, borderColor }]}>
      {/* Header: Title & Status */}
      <View style={styles.adminCardHeader}>
        <SkeletonBox width="60%" height={13} />
        <SkeletonBox width={80} height={20} style={{ borderRadius: 12 }} />
      </View>

      {/* Store Section */}
      <View style={[styles.adminStoreSection, { borderBottomColor: borderColor }]}>
        <View style={styles.adminStoreRow}>
          <SkeletonBox width={16} height={16} style={{ borderRadius: 8 }} />
          <SkeletonBox width="70%" height={14} style={{ marginLeft: 8 }} />
        </View>
        <View style={styles.adminSupplierRow}>
          <SkeletonBox width="25%" height={12} />
          <SkeletonBox width="45%" height={12} style={{ marginLeft: 6 }} />
        </View>
      </View>

      {/* Contact Info */}
      <View style={styles.adminCardInfo}>
        <SkeletonBox width={100} height={20} style={{ borderRadius: 6 }} />
        <SkeletonBox width={16} height={16} style={{ borderRadius: 8 }} />
      </View>

      {/* Address Section */}
      <View style={[styles.adminCardBody, { borderColor }]}>
        <View style={styles.adminAddressRow}>
          <SkeletonBox width={14} height={14} style={{ borderRadius: 7 }} />
          <View style={{ flex: 1, marginLeft: 6 }}>
            <SkeletonBox width="100%" height={12} style={{ marginBottom: 4 }} />
            <SkeletonBox width="70%" height={12} />
          </View>
        </View>
      </View>

      {/* Footer: ID & Action */}
      <View style={styles.adminCardFooter}>
        <View>
          <SkeletonBox width="40%" height={11} style={{ marginBottom: 2 }} />
          <SkeletonBox width={60} height={16} />
        </View>
        <SkeletonBox width={18} height={18} style={{ borderRadius: 9 }} />
      </View>
    </View>
  );
};

// Penerimaan/Transaksi Card Skeleton - matches request/transaction cards
export const SkeletonRequestCard = () => {
  const backgroundColor = useThemeColor({}, 'surface');
  const borderColor = useThemeColor({}, 'border');
  return (
    <View style={[styles.adminCard, { backgroundColor, borderColor }]}>
      {/* Header: Date & Status */}
      <View style={styles.adminCardHeader}>
        <SkeletonBox width="40%" height={13} />
        <SkeletonBox width={70} height={20} style={{ borderRadius: 12 }} />
      </View>

      {/* Store & Supplier Section */}
      <View style={[styles.adminStoreSection, { borderBottomColor: borderColor }]}>
        <View style={styles.adminStoreRow}>
          <SkeletonBox width={16} height={16} style={{ borderRadius: 8 }} />
          <SkeletonBox width="65%" height={14} style={{ marginLeft: 8 }} />
        </View>
        <View style={styles.adminSupplierRow}>
          <SkeletonBox width="25%" height={12} />
          <SkeletonBox width="50%" height={12} style={{ marginLeft: 6 }} />
        </View>
      </View>

      {/* Info Labels */}
      <View style={styles.adminCardInfo}>
        <SkeletonBox width={90} height={20} style={{ borderRadius: 6 }} />
        <SkeletonBox width={110} height={20} style={{ borderRadius: 6 }} />
      </View>

      {/* Items/Content Section */}
      <View style={[styles.adminCardBody, { borderColor }]}>
        <SkeletonBox width="80%" height={14} style={{ marginBottom: 4 }} />
        <SkeletonBox width="50%" height={12} />
      </View>

      {/* Footer: Total & Action */}
      <View style={styles.adminCardFooter}>
        <View>
          <SkeletonBox width="30%" height={11} style={{ marginBottom: 2 }} />
          <SkeletonBox width={80} height={16} />
        </View>
        <SkeletonBox width={18} height={18} style={{ borderRadius: 9 }} />
      </View>
    </View>
  );
};

export const SkeletonDetailPage = () => (
  <View style={styles.detailContainer}>
    <View style={styles.detailHeader}>
      <SkeletonBox width={80} height={80} style={{ borderRadius: 16 }} />
      <View style={{ flex: 1, marginLeft: 16 }}>
        <SkeletonBox width="70%" height={20} style={{ marginBottom: 8 }} />
        <SkeletonBox width="50%" height={14} style={{ marginBottom: 8 }} />
        <SkeletonBox width="40%" height={14} />
      </View>
    </View>
    <View style={styles.detailSection}>
      <SkeletonBox width="30%" height={18} style={{ marginBottom: 12 }} />
      <SkeletonBox width="100%" height={14} style={{ marginBottom: 8 }} />
      <SkeletonBox width="100%" height={14} style={{ marginBottom: 8 }} />
      <SkeletonBox width="80%" height={14} />
    </View>
    <View style={styles.detailSection}>
      <SkeletonBox width="30%" height={18} style={{ marginBottom: 12 }} />
      <SkeletonBox width="100%" height={14} style={{ marginBottom: 8 }} />
      <SkeletonBox width="90%" height={14} />
    </View>
  </View>
);

export const SkeletonForm = () => (
  <View style={styles.formContainer}>
    {[1, 2, 3, 4, 5].map((i) => (
      <View key={i} style={styles.formField}>
        <SkeletonBox width="30%" height={14} style={{ marginBottom: 8 }} />
        <SkeletonBox width="100%" height={48} style={{ borderRadius: 8 }} />
      </View>
    ))}
  </View>
);

export const SkeletonListPage = () => (
  <View style={{ padding: 16 }}>
    {[1, 2, 3, 4, 5].map((i) => (
      <SkeletonListItem key={i} />
    ))}
  </View>
);

// Admin List Page Skeleton
export const SkeletonAdminListPage = () => (
  <View style={{ padding: 16 }}>
    {[1, 2, 3, 4, 5].map((i) => (
      <SkeletonAdminCard key={i} />
    ))}
  </View>
);

// Request/Transaction List Page Skeleton
export const SkeletonRequestListPage = () => (
  <View style={{ padding: 16 }}>
    {[1, 2, 3, 4, 5].map((i) => (
      <SkeletonRequestCard key={i} />
    ))}
  </View>
);

// Barang Grid Skeleton - matches the 2-column product grid
export const SkeletonBarangGrid = () => (
  <View style={styles.barangGridContainer}>
    <View style={styles.barangRow}>
      <SkeletonBarangCard />
      <SkeletonBarangCard />
    </View>
    <View style={styles.barangRow}>
      <SkeletonBarangCard />
      <SkeletonBarangCard />
    </View>
    <View style={styles.barangRow}>
      <SkeletonBarangCard />
      <SkeletonBarangCard />
    </View>
  </View>
);

export const SkeletonBarangCard = () => {
  const backgroundColor = useThemeColor({}, 'surface');
  const borderColor = useThemeColor({}, 'border');
  return (
    <View style={[styles.barangCard, { backgroundColor, borderColor }]}>
      {/* Image */}
      <SkeletonBox width="100%" height={140} style={{ borderTopLeftRadius: 20, borderTopRightRadius: 20 }} />

      {/* Product Info */}
      <View style={styles.barangCardInfo}>
        <SkeletonBox width="80%" height={12} style={{ marginBottom: 8 }} />
        <SkeletonBox width="60%" height={16} style={{ marginBottom: 6 }} />
        <SkeletonBox width={60} height={20} style={{ marginBottom: 6, borderRadius: 4 }} />
        <SkeletonBox width="40%" height={10} />
      </View>
    </View>
  );
};

// Laporan Skeleton - matches the report page layout
export const SkeletonLaporan = () => {
  const surface = useThemeColor({}, 'surface');
  const border = useThemeColor({}, 'border');
  const cardLight = useThemeColor({ light: '#F1F5F9', dark: '#27272A' }, 'background');

  return (
    <View style={styles.laporanContainer}>
      {/* Tab Switcher */}
      <View style={[styles.laporanTabContainer, { backgroundColor: cardLight }]}>
        <SkeletonBox width="48%" height={38} style={{ borderRadius: 16 }} />
        <SkeletonBox width="48%" height={38} style={{ borderRadius: 16 }} />
      </View>

      {/* Main Highlight Card */}
      <View style={styles.laporanMainCard}>
        <View style={{ flex: 1 }}>
          <SkeletonBox width="60%" height={12} style={{ marginBottom: 12, backgroundColor: 'rgba(255,255,255,0.15)' }} />
          <SkeletonBox width="80%" height={24} style={{ marginBottom: 12, backgroundColor: 'rgba(255,255,255,0.15)' }} />
          <SkeletonBox width="40%" height={10} style={{ backgroundColor: 'rgba(255,255,255,0.15)' }} />
        </View>
        <SkeletonBox width={40} height={40} style={{ borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.1)' }} />
      </View>

      {/* Section Title */}
      <SkeletonBox width="40%" height={16} style={{ marginBottom: 16 }} />

      {/* Summary Grid 2x2 */}
      <View style={styles.laporanGrid}>
        {[1, 2, 3, 4].map((i) => (
          <View key={i} style={[styles.laporanSummaryCard, { backgroundColor: surface, borderColor: border }]}>
            <SkeletonBox width={40} height={40} style={{ borderRadius: 12, marginRight: 12 }} />
            <View style={{ flex: 1 }}>
              <SkeletonBox width="60%" height={10} style={{ marginBottom: 6 }} />
              <SkeletonBox width="40%" height={18} />
            </View>
          </View>
        ))}
      </View>

      {/* Export Section Title */}
      <SkeletonBox width="35%" height={16} style={{ marginTop: 20, marginBottom: 16 }} />

      {/* Export List */}
      <View style={[styles.laporanExportList, { backgroundColor: surface, borderColor: border }]}>
        {[1, 2, 3].map((i) => (
          <View key={i} style={[styles.laporanExportItem, { borderBottomColor: border }, i === 3 && { borderBottomWidth: 0 }]}>
            <SkeletonBox width={40} height={40} style={{ borderRadius: 10, marginRight: 12 }} />
            <View style={{ flex: 1 }}>
              <SkeletonBox width="50%" height={13} style={{ marginBottom: 6 }} />
              <SkeletonBox width="70%" height={10} />
            </View>
            <SkeletonBox width={20} height={20} style={{ borderRadius: 10 }} />
          </View>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  skeleton: {
    borderRadius: 8,
  },
  menuGridContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  menuGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    width: '100%',
  },
  menuItem: {
    width: '25%',
    alignItems: 'center',
    marginBottom: 24,
  },
  menuIcon: {
    borderRadius: 16,
  },
  productCard: {
    borderRadius: 8,
    marginBottom: 12,
    width: '48%',
    borderWidth: 1,
    overflow: 'hidden',
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 16,
    marginBottom: 16,
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 16,
    marginHorizontal: 16,
    marginBottom: 12,
    borderRadius: 12,
  },
  // Admin Card Styles
  adminCard: {
    borderRadius: 20,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
  },
  adminCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  adminStoreSection: {
    marginBottom: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  adminStoreRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  adminSupplierRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  adminCardInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  adminCardBody: {
    borderTopWidth: 1,
    borderBottomWidth: 1,
    paddingVertical: 12,
    marginBottom: 12,
  },
  adminAddressRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  adminCardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  // Barang Grid Styles
  barangGridContainer: {
    paddingHorizontal: 16,
    paddingBottom: 20,
  },
  barangRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  barangCard: {
    borderRadius: 20,
    width: '48%',
    borderWidth: 1,
    overflow: 'hidden',
  },
  barangCardInfo: {
    padding: 12,
  },
  detailContainer: {
    padding: 16,
  },
  detailHeader: {
    flexDirection: 'row',
    marginBottom: 24,
  },
  detailSection: {
    marginBottom: 24,
  },
  formContainer: {
    padding: 16,
  },
  formField: {
    marginBottom: 20,
  },
  // Base Skeleton Styles
  skeletonContainer: {
    backgroundColor: '#E2E8F0', // Akan di-override inline style oleh SkeletonBox menggunakan useThemeColor
    overflow: 'hidden', // Penting agar shimmer tidak keluar dari kotak
  },
  shimmerEffect: {
    width: '100%',
    height: '100%',
    backgroundColor: 'rgba(255, 255, 255, 0.4)', // Warna shimmer highlight
  },
  // Laporan Skeleton Styles
  laporanContainer: {
    padding: 20,
  },
  laporanTabContainer: {
    flexDirection: 'row',
    borderRadius: 15,
    padding: 5,
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  laporanMainCard: {
    backgroundColor: '#1976D2',
    padding: 24,
    borderRadius: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 25,
  },
  laporanGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  laporanSummaryCard: {
    width: '48%',
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
  },
  laporanExportList: {
    borderRadius: 16,
    paddingHorizontal: 16,
    borderWidth: 1,
  },
  laporanExportItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
});
