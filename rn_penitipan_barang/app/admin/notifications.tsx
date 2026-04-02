import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet, ActivityIndicator, Alert } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../contexts/AuthContext';
import { useTheme } from '../../contexts/ThemeContext';
import { notificationService, Notification } from '../../services/notificationService';
import { SkeletonListItem } from '../../components/SkeletonLoader';
import AdminHeader from '../../components/AdminHeader';
import { useThemeColor } from '../../hooks/use-theme-color';

export default function AdminNotifications() {
  const { token } = useAuth();
  const { isDark } = useTheme();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [groupedNotifications, setGroupedNotifications] = useState<Record<string, Notification[]>>({});
  const [loading, setLoading] = useState(true);

  const backgroundColor = useThemeColor({}, 'background');
  const surfaceColor = useThemeColor({}, 'surface');
  const textColor = useThemeColor({}, 'text');
  const textSubduedColor = useThemeColor({ light: '#64748B', dark: '#94A3B8' }, 'text');
  const borderColor = useThemeColor({}, 'border');
  const primaryColor = useThemeColor({ light: '#2196F3', dark: '#3B82F6' }, 'tint');

  useEffect(() => {
    loadNotifications();
  }, []);

  const loadNotifications = async () => {
    try {
      setLoading(true);
      const notifs = await notificationService.loadNotificationsFromBackend(token!);
      setNotifications(notifs);
      const grouped = notificationService.groupNotificationsByTime();
      setGroupedNotifications(grouped);
    } catch (error) {
      console.error('Error loading notifications:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordResetPress = (notification: PasswordResetNotification) => {
    Alert.alert(
      'Reset Password User',
      `${notification.user_name} (${notification.user_role}) meminta reset password.\n\nApakah Anda ingin mengedit user ini untuk memberikan password baru?`,
      [
        {
          text: 'Batal',
          style: 'cancel'
        },
        {
          text: 'Edit User',
          onPress: () => {
            // Mark as completed
            apiService.completePasswordReset(token!, notification.id)
              .then(() => {
                loadPasswordResetNotifications();
              })
              .catch(console.error);
            
            // Navigate to edit user screen
            if (notification.user_role === 'pemasok') {
              router.push(`/admin/edit-pemasok?userId=${notification.user_id}`);
            } else {
              router.push(`/admin/edit-pelanggan?userId=${notification.user_id}`);
            }
          }
        }
      ]
    );
  };

  const formatTimeAgo = (dateString: string) => {
    const now = new Date();
    const date = new Date(dateString);
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 1) return 'Baru saja';
    if (diffInMinutes < 60) return `${diffInMinutes} menit yang lalu`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)} jam yang lalu`;
    return `${Math.floor(diffInMinutes / 1440)} hari yang lalu`;
  };
  const handleNotificationPress = (notification: Notification) => {
    notificationService.markAsRead(notification.id);
    const grouped = notificationService.groupNotificationsByTime();
    setGroupedNotifications(grouped);
    
    // Handle password reset notifications
    if (notification.type === 'password_reset') {
      Alert.alert(
        'Reset Password User',
        `${notification.message}\n\nApakah Anda ingin mengedit user ini untuk memberikan password baru?`,
        [
          {
            text: 'Batal',
            style: 'cancel'
          },
          {
            text: 'Edit User',
            onPress: () => {
              // Navigate to edit user screen based on role
              const userData = notification.relatedData;
              if (userData && userData.user_role === 'pemasok') {
                router.push(`/admin/edit-pemasok?userId=${notification.relatedId}`);
              } else if (userData && userData.user_role === 'pelanggan') {
                router.push(`/admin/edit-pelanggan?userId=${notification.relatedId}`);
              }
            }
          }
        ]
      );
      return;
    }
    
    // Navigasi berdasarkan tipe notifikasi
    switch (notification.type) {
      case 'request':
        if (notification.relatedId) {
          router.push(`/admin/request-detail?requestId=${notification.relatedId}`);
        } else {
          router.push('/admin/penerimaan-list');
        }
        break;
      case 'user':
        router.push('/admin/users');
        break;
      case 'pemasok':
        router.push('/admin/pemasok');
        break;
      case 'pelanggan':
        router.push('/admin/pelanggan');
        break;
      case 'transaction':
        router.push('/admin/transaksi');
        break;
      case 'barang':
        router.push('/admin/barang-list');
        break;
      default:
        break;
    }
  };

  return (
    <View style={[styles.container, { backgroundColor }]}>
      <AdminHeader title="Notifikasi" borderBottom={true} />

      {loading ? (
        <View style={{ paddingTop: 20 }}>
          {[1, 2, 3, 4, 5].map((i) => <SkeletonListItem key={i} />)}
        </View>
      ) : Object.keys(groupedNotifications).length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="notifications-off-outline" size={80} color={textSubduedColor} />
          <Text style={[styles.emptyTitle, { color: textColor }]}>Belum Ada Notifikasi</Text>
          <Text style={[styles.emptyText, { color: textSubduedColor }]}>Notifikasi akan muncul di sini ketika ada aktivitas baru</Text>
        </View>
      ) : (
        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {/* Regular Notifications */}
        {Object.entries(groupedNotifications).map(([timeGroup, groupNotifications]) => (
          <View key={timeGroup}>
            {/* Group Label ala Gmail: Halus & Abu-abu */}
            <View style={[styles.sectionHeader, { backgroundColor: surfaceColor }]}>
              <Text style={[styles.sectionTitle, { color: textSubduedColor }]}>{timeGroup}</Text>
            </View>
            
            {groupNotifications.map((notification, index) => (
              <TouchableOpacity
                key={`${notification.id || 'notification'}_${index}_${timeGroup}`}
                style={[
                  styles.notificationItem,
                  { backgroundColor: surfaceColor },
                  !notification.isRead && { backgroundColor: isDark ? '#1E3A8A20' : '#E3F2FD' }
                ]}
                onPress={() => handleNotificationPress(notification)}
                activeOpacity={0.6}
              >
                {/* Avatar Bulat ala IG */}
                <View style={styles.avatarWrapper}>
                  <View style={[
                    styles.avatarCircle,
                    { backgroundColor: notificationService.getNotificationColor(notification.type) + '15' }
                  ]}>
                    <Ionicons 
                      name={notification.avatar || 'cube'} 
                      size={20} 
                      color={notificationService.getNotificationColor(notification.type)} 
                    />
                  </View>
                  {!notification.isRead && <View style={styles.activeDot} />}
                </View>
                
                <View style={styles.textWrapper}>
                  <View style={styles.textRow}>
                    <Text style={[
                      styles.messageText, 
                      { color: textColor },
                      !notification.isRead ? styles.textBold : styles.textRegular
                    ]}>
                      <Text style={[styles.titleText, { color: textColor }]}>{notification.title} </Text>
                      {notification.message}
                    </Text>
                  </View>
                  <Text style={[styles.timeText, { color: textSubduedColor }]}>{notification.time}</Text>
                </View>

                {/* Indikator Tipe (Opsional) */}
                {notification.type === 'request' && !notification.isRead && (
                  <View style={[styles.typeBadge, { borderColor: borderColor }]}>
                    <Text style={[styles.typeBadgeText, { color: textColor }]}>Baru</Text>
                  </View>
                )}
              </TouchableOpacity>
            ))}
          </View>
        ))}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    color: '#666',
    fontSize: 14,
  },
  content: {
    flex: 1,
  },
  sectionHeader: {
    paddingHorizontal: 16,
    paddingTop: 20,
    paddingBottom: 8,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '600',
  },
  notificationItem: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 12,
    alignItems: 'center',
    marginBottom: 1,
  },
  avatarWrapper: {
    position: 'relative',
    marginRight: 12,
  },
  avatarCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  activeDot: {
    position: 'absolute',
    right: 0,
    bottom: 2,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#0095f6',
    borderWidth: 2,
    borderColor: '#fff',
  },
  textWrapper: {
    flex: 1,
    justifyContent: 'center',
  },
  textRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  titleText: {
    fontWeight: '700',
  },
  messageText: {
    fontSize: 14,
    lineHeight: 18,
  },
  textBold: {
    fontWeight: '500',
  },
  textRegular: {
    fontWeight: '400',
  },
  timeText: {
    fontSize: 12,
    marginTop: 4,
  },
  typeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#F1F5F9',
    marginLeft: 8,
  },
  typeBadgeText: {
    fontSize: 10,
    fontWeight: '700',
  },
  phoneText: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
    paddingTop: 100,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginTop: 20,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
});