import React, { useEffect, useRef, useState } from 'react';
import { View, Text, TouchableOpacity, Modal, Animated, Dimensions, TouchableWithoutFeedback, Platform, FlatList, PanResponder } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { StyleSheet } from 'react-native';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');
const SNAP_TOP = 80;
const SNAP_MIDDLE = SCREEN_HEIGHT * 0.5;

interface PelangganSheetProps {
  visible: boolean;
  onClose: () => void;
  pelangganList: any[];
  onSelect: (pelanggan: any) => void;
  title?: string;
}

export default function PelangganSheet({ visible, onClose, pelangganList, onSelect, title }: PelangganSheetProps) {
  const sheetY = useRef(new Animated.Value(SNAP_MIDDLE)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;
  const [isAtTop, setIsAtTop] = useState(true);

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.timing(sheetY, {
          toValue: SNAP_TOP,
          duration: 400,
          useNativeDriver: false,
        }),
        Animated.timing(opacityAnim, {
          toValue: 1,
          duration: 400,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(sheetY, {
          toValue: SCREEN_HEIGHT,
          duration: 300,
          useNativeDriver: false,
        }),
        Animated.timing(opacityAnim, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [visible]);

  const handleSelect = (pelanggan: any) => {
    onClose();
    setTimeout(() => onSelect(pelanggan), 100);
  };

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => isAtTop,
      onMoveShouldSetPanResponder: (_, g) => isAtTop && g.dy !== 0,
      onPanResponderMove: (_, g) => {
        if (g.moveY > SNAP_TOP) sheetY.setValue(g.moveY);
      },
      onPanResponderRelease: (_, g) => {
        if (g.moveY < SCREEN_HEIGHT * 0.4 || g.vy < -0.5) {
          Animated.timing(sheetY, { toValue: SNAP_TOP, duration: 300, useNativeDriver: false }).start();
        } else if (g.moveY > SCREEN_HEIGHT * 0.7 || g.vy > 0.5) {
          onClose();
        } else {
          Animated.timing(sheetY, { toValue: SNAP_MIDDLE, duration: 300, useNativeDriver: false }).start();
        }
      },
    })
  ).current;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={onClose}
    >
      <Animated.View style={[styles.overlay, { opacity: opacityAnim }]}>
        <TouchableWithoutFeedback onPress={onClose}>
          <View style={styles.overlayTouchable} />
        </TouchableWithoutFeedback>

        <Animated.View style={[styles.sheet, { top: sheetY }]}>
          <View {...panResponder.panHandlers} style={styles.handleArea}>
            <View style={styles.handleBar} />
          </View>

          {title && (
            <View style={styles.titleContainer}>
              <Text style={styles.title}>{title}</Text>
            </View>
          )}

          <FlatList
            data={pelangganList}
            keyExtractor={(item) => item.id_pelanggan.toString()}
            onScroll={(e) => setIsAtTop(e.nativeEvent.contentOffset.y <= 0)}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={styles.card}
                onPress={() => handleSelect(item)}
                activeOpacity={0.7}
              >
                <View style={styles.roleIndicator} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.cardTitle} numberOfLines={1}>{item.nama}</Text>
                  <Text style={styles.cardSub}>{item.nama_toko}</Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color="#CBD5E1" />
              </TouchableOpacity>
            )}
            contentContainerStyle={{ paddingBottom: 150, paddingHorizontal: 20, paddingTop: 8 }}
          />
        </Animated.View>
      </Animated.View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.6)',
    justifyContent: 'flex-end',
  },
  overlayTouchable: {
    ...StyleSheet.absoluteFillObject,
  },
  sheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'white',
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    elevation: 25,
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowRadius: 20,
  },
  handleArea: {
    height: 35,
    justifyContent: 'center',
    alignItems: 'center',
  },
  handleBar: {
    width: 45,
    height: 5,
    backgroundColor: '#E2E8F0',
    borderRadius: 10,
  },
  titleContainer: {
    paddingVertical: 20,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    marginBottom: 12,
  },
  title: {
    fontSize: 13,
    color: '#64748B',
    textAlign: 'center',
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    backgroundColor: '#F8FAFC',
    borderRadius: 18,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  roleIndicator: {
    width: 4,
    height: 25,
    borderRadius: 2,
    marginRight: 15,
    backgroundColor: '#10B981',
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1E293B',
  },
  cardSub: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
  },
});
