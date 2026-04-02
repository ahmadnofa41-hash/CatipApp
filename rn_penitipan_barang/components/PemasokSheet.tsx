import React, { useEffect, useRef, useState } from 'react';
import { View, Text, TouchableOpacity, Modal, Animated, Dimensions, TouchableWithoutFeedback, Platform, FlatList, PanResponder } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { StyleSheet } from 'react-native';
import { useThemeColor } from '../hooks/use-theme-color';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');
const SNAP_TOP = 80;
const SNAP_MIDDLE = SCREEN_HEIGHT * 0.5;

interface PemasokSheetProps {
  visible: boolean;
  onClose: () => void;
  pemasokList: any[];
  onSelect: (pemasok: any) => void;
  title?: string;
}

export default function PemasokSheet({ visible, onClose, pemasokList, onSelect, title }: PemasokSheetProps) {
  const sheetY = useRef(new Animated.Value(SNAP_MIDDLE)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;
  const [isAtTop, setIsAtTop] = useState(true);

  const backgroundColor = useThemeColor({}, 'background');
  const surfaceColor = useThemeColor({}, 'surface');
  const textColor = useThemeColor({}, 'text');
  const textSubduedColor = useThemeColor({ light: '#64748B', dark: '#94A3B8' }, 'text');
  const borderColor = useThemeColor({}, 'border');
  const surfaceSubduedColor = useThemeColor({}, 'surfaceSubdued');
  const primaryColor = useThemeColor({ light: '#2196F3', dark: '#3B82F6' }, 'tint');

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

  const handleSelect = (pemasok: any) => {
    onClose();
    setTimeout(() => onSelect(pemasok), 100);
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

        <Animated.View style={[styles.sheet, { backgroundColor: surfaceColor, top: sheetY }]}>
          <View {...panResponder.panHandlers} style={styles.handleArea}>
            <View style={[styles.handleBar, { backgroundColor: borderColor }]} />
          </View>

          {title && (
            <View style={[styles.titleContainer, { borderBottomColor: borderColor }]}>
              <Text style={[styles.title, { color: textSubduedColor }]}>{title}</Text>
            </View>
          )}

          <FlatList
            data={pemasokList}
            keyExtractor={(item) => (item.id_penitip || item.id || Math.random()).toString()}
            onScroll={(e) => setIsAtTop(e.nativeEvent.contentOffset.y <= 0)}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={[styles.card, { backgroundColor: surfaceSubduedColor, borderColor }]}
                onPress={() => handleSelect(item)}
                activeOpacity={0.7}
              >
                <View style={[styles.roleIndicator, { backgroundColor: primaryColor }]} />
                <View style={{ flex: 1 }}>
                  <Text style={[styles.cardTitle, { color: textColor }]} numberOfLines={1}>{item.nama}</Text>
                  <Text style={[styles.cardSub, { color: textSubduedColor }]}>{item.no_telpon}</Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color={textSubduedColor} />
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
    borderRadius: 10,
  },
  titleContainer: {
    paddingVertical: 20,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    marginBottom: 12,
  },
  title: {
    fontSize: 13,
    textAlign: 'center',
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    borderRadius: 18,
    marginBottom: 10,
    borderWidth: 1,
  },
  roleIndicator: {
    width: 4,
    height: 25,
    borderRadius: 2,
    marginRight: 15,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  cardSub: {
    fontSize: 12,
    marginTop: 2,
  },
});
