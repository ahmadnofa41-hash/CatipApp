import React, { useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, Modal, Animated, Dimensions, TouchableWithoutFeedback, Platform, useColorScheme } from 'react-native';
import { PanGestureHandler, State } from 'react-native-gesture-handler';
import { Ionicons } from '@expo/vector-icons';
import { StyleSheet } from 'react-native';
import { getActionSheetDimensions, SCREEN_SIZES } from '../utils/responsive';
import { useThemeColor } from '../hooks/use-theme-color';

const { height: screenHeight } = Dimensions.get('window');

interface ActionSheetOption {
  title: string;
  icon?: string;
  onPress: () => void;
  destructive?: boolean;
}

interface ActionSheetProps {
  visible: boolean;
  onClose: () => void;
  options: ActionSheetOption[];
  title?: string;
}

export default function ActionSheet({ visible, onClose, options, title }: ActionSheetProps) {
  const slideAnim = useRef(new Animated.Value(500)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(0)).current;
  
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  
  const backgroundColor = useThemeColor({}, 'surface');
  const textColor = useThemeColor({}, 'text');
  const textSubduedColor = useThemeColor({ light: '#64748B', dark: '#94A3B8' }, 'text');
  const borderColor = useThemeColor({}, 'border');
  const primaryColor = useThemeColor({ light: '#2196F3', dark: '#3B82F6' }, 'tint');
  const overlayColor = isDark ? 'rgba(0, 0, 0, 0.7)' : 'rgba(15, 23, 42, 0.6)';
  const handleColor = useThemeColor({ light: '#E2E8F0', dark: '#475569' }, 'border');

  const dimensions = getActionSheetDimensions(options.length, !!title);
  const sheetHeight = dimensions.height;

  useEffect(() => {
    if (visible) {
      translateY.setValue(0);
      Animated.parallel([
        Animated.timing(slideAnim, {
          toValue: 0,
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
        Animated.timing(slideAnim, {
          toValue: sheetHeight,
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
  }, [visible, sheetHeight]);

  const handleOptionPress = (option: ActionSheetOption) => {
    onClose();
    setTimeout(() => option.onPress(), 100);
  };

  const onGestureEvent = Animated.event(
    [{ nativeEvent: { translationY: translateY } }],
    { 
      useNativeDriver: false,
      listener: (event) => {
        const clampedY = Math.max(0, event.nativeEvent.translationY);
        translateY.setValue(clampedY);
      }
    }
  );

  const onHandlerStateChange = (event: any) => {
    if (event.nativeEvent.oldState === State.ACTIVE) {
      const { translationY, velocityY } = event.nativeEvent;
      const clampedY = Math.max(0, translationY);
      
      if (clampedY > 100 || velocityY > 500) {
        onClose();
      } else {
        Animated.timing(translateY, {
          toValue: 0,
          duration: 300,
          useNativeDriver: false,
        }).start();
      }
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={onClose}
    >
      <Animated.View style={[styles.overlay, { opacity: opacityAnim, backgroundColor: overlayColor }]}>
        <TouchableWithoutFeedback onPress={onClose}>
          <View style={styles.overlayTouchable} />
        </TouchableWithoutFeedback>
        
        <PanGestureHandler
          onGestureEvent={onGestureEvent}
          onHandlerStateChange={onHandlerStateChange}
        >
          <Animated.View
            style={[
              styles.container,
              { backgroundColor },
              {
                transform: [
                  { translateY: slideAnim },
                  { translateY: translateY }
                ],
              },
            ]}
          >
            <View style={[styles.handle, { backgroundColor: handleColor }]} />
            
            {title && (
              <View style={[styles.titleContainer, { borderBottomColor: borderColor }]}>
                <Text style={[styles.title, { color: textSubduedColor }]}>{title}</Text>
              </View>
            )}
            
            <View style={styles.optionsContainer}>
              {options.map((option, index) => (
                <TouchableOpacity
                  key={index}
                  style={[
                    styles.option,
                    index === options.length - 1 && styles.lastOption
                  ]}
                  onPress={() => handleOptionPress(option)}
                  activeOpacity={0.7}
                >
                  {option.icon && (
                    <Ionicons 
                      name={option.icon} 
                      size={24} 
                      color={option.destructive ? '#FF3B30' : primaryColor} 
                      style={styles.optionIcon}
                    />
                  )}
                  <Text 
                    style={[
                      styles.optionText,
                      { color: textColor },
                      option.destructive && styles.destructiveText
                    ]}
                  >
                    {option.title}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </Animated.View>
        </PanGestureHandler>
      </Animated.View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  overlayTouchable: {
    ...StyleSheet.absoluteFillObject,
  },
  container: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    paddingTop: 12,
    paddingBottom: Platform.OS === 'android' ? 20 : 35,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 20,
  },
  handle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 8,
  },
  titleContainer: {
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    marginBottom: 8,
  },
  title: {
    fontSize: 13,
    textAlign: 'center',
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  optionsContainer: {
    paddingHorizontal: 12,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    marginVertical: 2,
  },
  lastOption: {
    marginBottom: 0,
  },
  optionIcon: {
    marginRight: 16,
    width: 22,
    textAlign: 'center',
  },
  optionText: {
    fontSize: 15,
    fontWeight: '600',
    flex: 1,
  },
  destructiveText: {
    color: '#EF4444',
  },
});