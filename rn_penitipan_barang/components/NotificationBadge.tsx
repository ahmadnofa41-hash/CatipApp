import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { notificationService } from '../services/notificationService';

interface NotificationBadgeProps {
  size?: number;
  color?: string;
  style?: any;
}

export const NotificationBadge: React.FC<NotificationBadgeProps> = ({ 
  size = 20, 
  color = '#666',
  style 
}) => {
  const unreadCount = notificationService.getUnreadCount();

  return (
    <TouchableOpacity 
      onPress={() => router.push('/admin/notifications')} 
      style={[{
        padding: 8,
        borderRadius: 20,
        backgroundColor: '#f8f9fa',
        position: 'relative',
      }, style]}
    >
      <Ionicons name="notifications-outline" size={size} color={color} />
      {unreadCount > 0 && (
        <View style={{
          position: 'absolute',
          top: 4,
          right: 4,
          backgroundColor: '#FF4444',
          borderRadius: 8,
          minWidth: 16,
          height: 16,
          justifyContent: 'center',
          alignItems: 'center',
        }}>
          <Text style={{
            color: 'white',
            fontSize: 10,
            fontWeight: 'bold',
          }}>
            {unreadCount > 99 ? '99+' : unreadCount}
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );
};