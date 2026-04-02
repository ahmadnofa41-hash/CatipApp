import React from 'react';
import { View, Text, TouchableOpacity, Modal } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useAuth } from '../contexts/AuthContext';
import { useThemeColor } from '../hooks/use-theme-color';

interface TokenExpiredModalProps {
  visible: boolean;
  onClose: () => void;
}

export default function TokenExpiredModal({ visible, onClose }: TokenExpiredModalProps) {
  const { logout } = useAuth();

  const backgroundColor = useThemeColor({}, 'surface');
  const textColor = useThemeColor({}, 'text');
  const textSubdued = useThemeColor({ light: '#666', dark: '#9CA3AF' }, 'text');

  const handleLoginAgain = async () => {
    await logout();
    onClose();
    router.replace('/login');
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={onClose}
    >
      <View style={{
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20
      }}>
        <View style={{
          backgroundColor,
          borderRadius: 12,
          padding: 24,
          width: '100%',
          maxWidth: 320,
          alignItems: 'center'
        }}>
          <View style={{
            width: 60,
            height: 60,
            borderRadius: 30,
            backgroundColor: '#FF5722',
            justifyContent: 'center',
            alignItems: 'center',
            marginBottom: 16
          }}>
            <Ionicons name="time-outline" size={32} color="white" />
          </View>

          <Text style={{
            fontSize: 18,
            fontWeight: 'bold',
            color: textColor,
            textAlign: 'center',
            marginBottom: 8
          }}>
            Sesi Berakhir
          </Text>

          <Text style={{
            fontSize: 14,
            color: textSubdued,
            textAlign: 'center',
            marginBottom: 24,
            lineHeight: 20
          }}>
            Sesi login Anda telah berakhir. Silakan login kembali untuk melanjutkan.
          </Text>

          <TouchableOpacity
            style={{
              backgroundColor: '#2196F3',
              paddingHorizontal: 32,
              paddingVertical: 12,
              borderRadius: 8,
              width: '100%'
            }}
            onPress={handleLoginAgain}
          >
            <Text style={{
              color: 'white',
              fontSize: 16,
              fontWeight: '600',
              textAlign: 'center'
            }}>
              Login Kembali
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}