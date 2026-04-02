import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet, ActivityIndicator, useColorScheme } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../contexts/AuthContext';
import { notificationService, Notification } from '../../services/notificationService';
import { SkeletonListItem } from '../../components/SkeletonLoader';
import AdminHeader from '../../components/AdminHeader';
import EmptyState from '../../components/EmptyState';
import { useThemeColor } from '../../hooks/use-theme-color';

export default function PemasokNotifications() {
  const { token, user } = useAuth();
  const [groupedNotifications, setGroupedNotifications] = useState<Record<string, Notification[]>>({});
  const [loading, setLoading] = useState(true);

  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const backgroundColor = useThemeColor({}, 'background');
  const textColor = useThemeColor({}, 'text');
  const textSubduedColor = useThemeColor({ light: '#8E8E8E', dark: '#94A3B8' }, 'text');
  const borderColor = useThemeColor({}, 'border');
  const surfaceColor = useThemeColor({}, 'surface');
  const unreadBg = useThemeColor({ light: '#E3F2FD', dark: '#1E293B' }, 'surface');
  const primaryColor = useThemeColor({ light: '#0095f6', dark: '#3B82F6' }, 'tint');

  useEffect(() => {
    loadNotifications();
  }, []);

  const loadNotifications = async () => {
    try {
      setLoading(true);
      await notificationService.loadNotificationsForPemasok(token!, user!.id);
      setGroupedNotifications(notificationService.groupNotificationsByTime());
    } catch (error) {
      console.error('Error loading notifications:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleNotificationPress = (notification: Notification) => {
    notificationService.markAsRead(notification.id);
    setGroupedNotifications(notificationService.groupNotificationsByTime());

    switch (notification.type) {
      case 'request':
        if (notification.relatedId) {
          router.push(`/pemasok/request-detail?id=${notification.relatedId}`);
        } else {
          router.push('/pemasok/penerimaan-list');
        }
        break;
      case 'pelanggan':
        router.push('/pemasok/pelanggan');
        break;
      case 'transaction':
        router.push('/pemasok/transaksi');
        break;
      case 'barang':
        router.push('/pemasok/barang');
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
        <EmptyState
          icon="notifications-off-outline"
          title="Belum Ada Notifikasi"
          subtitle="Notifikasi akan muncul di sini ketika ada aktivitas baru"
        />
      ) : (
        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {Object.entries(groupedNotifications).map(([timeGroup, groupNotifications]) => (
            <View key={timeGroup}>
              <View style={[styles.sectionHeader, { backgroundColor, borderBottomColor: borderColor }]}>
                <Text style={[styles.sectionTitle, { color: textSubduedColor }]}>{timeGroup}</Text>
              </View>

              {groupNotifications.map((notification, index) => (
                <TouchableOpacity
                  key={`${timeGroup}_${notification.id || index}`}
                  style={[styles.notificationItem, { backgroundColor }, !notification.isRead && { backgroundColor: unreadBg }]}
                  onPress={() => handleNotificationPress(notification)}
                  activeOpacity={0.6}
                >
                  <View style={styles.avatarWrapper}>
                    <View style={[styles.avatarCircle, { backgroundColor: notificationService.getNotificationColor(notification.type) + '15' }]}>
                      <Ionicons name={(notification.avatar as any) || 'cube'} size={20} color={notificationService.getNotificationColor(notification.type)} />
                    </View>
                    {!notification.isRead && <View style={[styles.activeDot, { backgroundColor: primaryColor, borderColor: backgroundColor }]} />}
                  </View>

                  <View style={styles.textWrapper}>
                    <View style={styles.textRow}>
                      <Text style={[styles.messageText, { color: textColor }, !notification.isRead ? styles.textBold : styles.textRegular]}>
                        <Text style={[styles.titleText, { color: textColor }]}>{notification.title} </Text>
                        {notification.message}
                      </Text>
                    </View>
                    <Text style={[styles.timeText, { color: textSubduedColor }]}>{notification.time}</Text>
                  </View>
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
  container: { flex: 1 },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { marginTop: 10, fontSize: 14 },
  content: { flex: 1 },
  sectionHeader: { paddingHorizontal: 16, paddingTop: 20, paddingBottom: 8 },
  sectionTitle: { fontSize: 13, fontWeight: '600' },
  notificationItem: { flexDirection: 'row', paddingHorizontal: 16, paddingVertical: 12, alignItems: 'center', marginBottom: 1 },
  unreadBackground: {},
  avatarWrapper: { position: 'relative', marginRight: 12 },
  avatarCircle: { width: 44, height: 44, borderRadius: 22, justifyContent: 'center', alignItems: 'center' },
  activeDot: { position: 'absolute', right: 0, bottom: 2, width: 12, height: 12, borderRadius: 6, borderWidth: 2 },
  textWrapper: { flex: 1, justifyContent: 'center' },
  textRow: { flexDirection: 'row', flexWrap: 'wrap' },
  titleText: { fontWeight: '700' },
  messageText: { fontSize: 14, lineHeight: 18 },
  textBold: { fontWeight: '500' },
  textRegular: { fontWeight: '400' },
  timeText: { fontSize: 12, marginTop: 4 },
});
