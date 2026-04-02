import { apiService } from './api';
import AsyncStorage from '@react-native-async-storage/async-storage';

const READ_NOTIFICATIONS_KEY = '@read_notifications';

export interface Notification {
  id: string;
  type: 'user' | 'request' | 'transaction' | 'system' | 'pemasok' | 'pelanggan' | 'barang' | 'password_reset';
  title: string;
  message: string;
  time: string;
  isRead: boolean;
  avatar?: string;
  actionButton?: string;
  relatedId?: string | number;
  relatedData?: any;
}

class NotificationService {
  private notifications: Notification[] = [];
  private readNotificationIds: Set<string> = new Set();

  async loadReadStatus() {
    try {
      const stored = await AsyncStorage.getItem(READ_NOTIFICATIONS_KEY);
      if (stored) {
        this.readNotificationIds = new Set(JSON.parse(stored));
      }
    } catch (error) {
      console.error('Error loading read status:', error);
    }
  }

  async saveReadStatus() {
    try {
      await AsyncStorage.setItem(
        READ_NOTIFICATIONS_KEY,
        JSON.stringify(Array.from(this.readNotificationIds))
      );
    } catch (error) {
      console.error('Error saving read status:', error);
    }
  }

  async loadNotificationsFromBackend(token: string): Promise<Notification[]> {
    await this.loadReadStatus();
    
    try {
      // Use Promise.allSettled to handle individual API failures gracefully
      const results = await Promise.allSettled([
        apiService.getAllRequestBarang(token),
        apiService.getAllUsers(token),
        apiService.getAllPemasok(token),
        apiService.getAllPelanggan(token),
        apiService.getAllBarang(token),
        apiService.getAllTransaksi(token),
        this.getRecentOTPCodes(token),
      ]);

      // Extract successful results, use empty arrays for failed ones
      const requestBarang = results[0].status === 'fulfilled' ? results[0].value : [];
      const users = results[1].status === 'fulfilled' ? results[1].value : [];
      const pemasok = results[2].status === 'fulfilled' ? results[2].value : [];
      const pelanggan = results[3].status === 'fulfilled' ? results[3].value : [];
      const barang = results[4].status === 'fulfilled' ? results[4].value : [];
      const transaksi = results[5].status === 'fulfilled' ? results[5].value : [];
      const otpCodes = results[6].status === 'fulfilled' ? results[6].value : [];

      // Log any failed requests
      results.forEach((result, index) => {
        if (result.status === 'rejected') {
          const endpoints = ['request-barang', 'users', 'pemasok', 'pelanggan', 'barang', 'transaksi', 'otp-codes'];
          console.warn(`Failed to load ${endpoints[index]}:`, result.reason?.message);
        }
      });

      const notifications: Notification[] = [];
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

      // Password Reset Notifications from OTP codes
      otpCodes.forEach(otpRecord => {
        if (otpRecord.user_id && otpRecord.user_role && otpRecord.user_name) {
          const notifId = `password_reset_${otpRecord.id}`;
          notifications.push({
            id: notifId,
            type: 'password_reset',
            title: 'Reset Password',
            message: `${otpRecord.user_name} (${otpRecord.user_role}) meminta reset password`,
            time: this.getTimeAgo(otpRecord.created_at),
            isRead: this.readNotificationIds.has(notifId),
            avatar: 'key',
            relatedId: otpRecord.user_id,
            relatedData: otpRecord,
          });
        }
      });

      // Notifikasi Request Barang (semua status kecuali draft)
      requestBarang
        .filter(req => req.status !== 'draft')
        .forEach(req => {
          const notifId = `req_${req.id}`;
          const itemsText = req.items && req.items.length > 0 
            ? req.items.map(item => `${item.nama_barang} (${item.jumlah_dibutuhkan})`).join(', ')
            : 'Permintaan barang';
          
          let title = 'Permintaan Barang';
          if (req.status === 'pending') title = 'Permintaan Baru';
          else if (req.status === 'proses') title = 'Permintaan Diproses';
          else if (req.status === 'selesai') title = 'Permintaan Selesai';
          else if (req.status === 'dibatalkan') title = 'Permintaan Dibatalkan';
          
          notifications.push({
            id: notifId,
            type: 'request',
            title,
            message: `${req.pelanggan_nama || 'Pelanggan'}: ${itemsText}`,
            time: this.getTimeAgo(req.updated_at || req.created_at),
            isRead: this.readNotificationIds.has(notifId),
            avatar: 'mail',
            relatedId: req.id,
            relatedData: req,
          });
        });

      // Notifikasi User Baru (7 hari terakhir)
      users
        .filter(user => new Date(user.created_at) > sevenDaysAgo && user.role !== 'admin')
        .forEach(user => {
          const notifId = `user_${user.id}`;
          notifications.push({
            id: notifId,
            type: 'user',
            title: 'Pengguna Baru',
            message: `${user.no_telpon} terdaftar sebagai ${user.role}`,
            time: this.getTimeAgo(user.created_at),
            isRead: this.readNotificationIds.has(notifId),
            avatar: 'person-add',
            relatedId: user.id,
          });
        });

      // Notifikasi Pemasok Baru
      pemasok
        .filter(p => new Date(p.created_at) > sevenDaysAgo)
        .forEach(p => {
          const notifId = `pemasok_${p.id}`;
          notifications.push({
            id: notifId,
            type: 'pemasok',
            title: 'Pemasok Baru',
            message: `${p.nama} telah terdaftar sebagai pemasok`,
            time: this.getTimeAgo(p.created_at),
            isRead: this.readNotificationIds.has(notifId),
            avatar: 'business',
            relatedId: p.user_id,
          });
        });

      // Notifikasi Pelanggan Baru
      pelanggan
        .filter(p => new Date(p.created_at) > sevenDaysAgo)
        .forEach(p => {
          const notifId = `pelanggan_${p.id}`;
          notifications.push({
            id: notifId,
            type: 'pelanggan',
            title: 'Pelanggan Baru',
            message: `${p.nama} - ${p.nama_toko || 'Toko'} telah bergabung`,
            time: this.getTimeAgo(p.created_at),
            isRead: this.readNotificationIds.has(notifId),
            avatar: 'storefront',
            relatedId: p.user_id,
          });
        });

      // Notifikasi Barang Baru
      barang
        .filter(b => new Date(b.created_at) > sevenDaysAgo)
        .forEach(b => {
          const notifId = `barang_new_${b.id}`;
          notifications.push({
            id: notifId,
            type: 'barang',
            title: 'Barang Baru',
            message: `${b.nama} ditambahkan dengan harga ${this.formatCurrency(b.harga)}`,
            time: this.getTimeAgo(b.created_at),
            isRead: this.readNotificationIds.has(notifId),
            avatar: 'cube',
            relatedId: b.id,
          });
        });

      // Notifikasi Transaksi (exclude self-created by admin)
      transaksi
        .filter(t => new Date(t.created_at) > sevenDaysAgo && t.created_by !== 'admin')
        .forEach(t => {
          const notifId = `transaksi_${t.id}`;
          notifications.push({
            id: notifId,
            type: 'transaction',
            title: 'Transaksi Baru',
            message: `${t.pelanggan_nama || 'Pelanggan'} - ${this.formatCurrency(t.nominal)}`,
            time: this.getTimeAgo(t.created_at),
            isRead: this.readNotificationIds.has(notifId),
            avatar: 'card',
            relatedId: t.id,
          });
        });

      // Sort by time (newest first)
      notifications.sort((a, b) => {
        const timeA = this.parseTimeAgo(a.time);
        const timeB = this.parseTimeAgo(b.time);
        return timeA - timeB;
      });

      this.notifications = notifications;
      return notifications;
    } catch (error) {
      console.error('Error loading notifications:', error);
      return [];
    }
  }

  private getTimeAgo(dateString: string): string {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Baru saja';
    if (diffMins < 60) return `${diffMins} menit`;
    if (diffHours < 24) return `${diffHours} jam`;
    if (diffDays === 1) return '1 hari';
    if (diffDays < 7) return `${diffDays} hari`;
    return `${Math.floor(diffDays / 7)} minggu`;
  }

  private parseTimeAgo(timeStr: string): number {
    if (timeStr === 'Baru saja') return 0;
    const match = timeStr.match(/(\d+)\s+(menit|jam|hari|minggu)/);
    if (!match) return 999999;
    
    const value = parseInt(match[1]);
    const unit = match[2];
    
    switch (unit) {
      case 'menit': return value;
      case 'jam': return value * 60;
      case 'hari': return value * 1440;
      case 'minggu': return value * 10080;
      default: return 999999;
    }
  }

  getNotifications(): Notification[] {
    return this.notifications;
  }

  getUnreadCount(): number {
    return this.notifications.filter(n => !n.isRead).length;
  }

  markAsRead(id: string): void {
    const notification = this.notifications.find(n => n.id === id);
    if (notification) {
      notification.isRead = true;
      this.readNotificationIds.add(id);
      this.saveReadStatus();
    }
  }

  markAllAsRead(): void {
    this.notifications.forEach(n => {
      n.isRead = true;
      this.readNotificationIds.add(n.id);
    });
    this.saveReadStatus();
  }

  groupNotificationsByTime(): Record<string, Notification[]> {
    return this.notifications.reduce((groups, notification) => {
      let timeGroup = '';
      
      if (notification.time.includes('jam') || notification.time === 'Baru saja') {
        timeGroup = 'Hari Ini';
      } else if (notification.time === '1 hari') {
        timeGroup = 'Kemarin';
      } else {
        timeGroup = 'Minggu Ini';
      }

      if (!groups[timeGroup]) {
        groups[timeGroup] = [];
      }
      groups[timeGroup].push(notification);
      return groups;
    }, {} as Record<string, Notification[]>);
  }

  getNotificationIcon(type: string): string {
    switch (type) {
      case 'user': return 'person-add';
      case 'request': return 'mail';
      case 'transaction': return 'card';
      case 'system': return 'checkmark-circle';
      case 'pemasok': return 'business';
      case 'pelanggan': return 'people';
      case 'barang': return 'cube';
      case 'password_reset': return 'key';
      default: return 'notifications';
    }
  }

  getNotificationColor(type: string): string {
    switch (type) {
      case 'user': return '#2196F3';
      case 'request': return '#9C27B0';
      case 'transaction': return '#FF9800';
      case 'system': return '#4CAF50';
      case 'pemasok': return '#2196F3';
      case 'pelanggan': return '#4CAF50';
      case 'barang': return '#FF9800';
      case 'password_reset': return '#EF4444';
      default: return '#666';
    }
  }

  private async getRecentOTPCodes(token: string): Promise<any[]> {
    try {
      // This would need a new API endpoint to get OTP codes with user info
      // For now, return empty array
      return [];
    } catch (error) {
      console.error('Error loading OTP codes:', error);
      return [];
    }
  }

  async loadNotificationsForPemasok(token: string, userId: number): Promise<Notification[]> {
    await this.loadReadStatus();
    
    try {
      const pemasokData = await apiService.getPenitipByUserId(token, userId);
      if (!pemasokData?.id) return [];

      // Use Promise.allSettled to handle individual API failures gracefully
      const results = await Promise.allSettled([
        apiService.getAllPelanggan(token),
        apiService.getAllTransaksi(token),
        apiService.getAllBarang(token),
        apiService.getAllRequestBarang(token),
      ]);

      const pelanggan = results[0].status === 'fulfilled' ? results[0].value : [];
      const transaksi = results[1].status === 'fulfilled' ? results[1].value : [];
      const barang = results[2].status === 'fulfilled' ? results[2].value : [];
      const requestBarang = results[3].status === 'fulfilled' ? results[3].value : [];

      const notifications: Notification[] = [];
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

      // Notifikasi Permintaan dari Pelanggan
      requestBarang
        .filter(req => req.pemasok_id === pemasokData.id && req.status !== 'draft')
        .forEach(req => {
          const notifId = `req_${req.id}`;
          let title = 'Permintaan Barang';
          if (req.status === 'pending') title = 'Permintaan Baru';
          else if (req.status === 'proses') title = 'Permintaan Diproses';
          else if (req.status === 'selesai') title = 'Permintaan Selesai';
          
          const itemsText = req.items && req.items.length > 0 
            ? req.items.map(item => `${item.nama_barang} (${item.jumlah_dibutuhkan})`).join(', ')
            : 'Permintaan barang';
            
          notifications.push({
            id: notifId,
            type: 'request',
            title,
            message: `${req.pelanggan_nama || 'Pelanggan'}: ${itemsText}`,
            time: this.getTimeAgo(req.updated_at || req.created_at),
            isRead: this.readNotificationIds.has(notifId),
            avatar: 'mail',
            relatedId: req.id,
          });
        });

      // Notifikasi Pelanggan Baru
      pelanggan
        .filter(p => p.pemasok_id === pemasokData.id && new Date(p.created_at) > sevenDaysAgo)
        .forEach(p => {
          const notifId = `pelanggan_${p.id}`;
          notifications.push({
            id: notifId,
            type: 'pelanggan',
            title: 'Pelanggan Baru',
            message: `${p.nama} - ${p.nama_toko || 'Toko'} telah bergabung`,
            time: this.getTimeAgo(p.created_at),
            isRead: this.readNotificationIds.has(notifId),
            avatar: 'storefront',
            relatedId: p.id,
          });
        });

      // Notifikasi Barang Baru dari Admin
      barang
        .filter(b => new Date(b.created_at) > sevenDaysAgo)
        .forEach(b => {
          const notifId = `barang_new_${b.id}`;
          notifications.push({
            id: notifId,
            type: 'barang',
            title: 'Barang Baru',
            message: `${b.nama} tersedia dengan harga ${this.formatCurrency(b.harga)}`,
            time: this.getTimeAgo(b.created_at),
            isRead: this.readNotificationIds.has(notifId),
            avatar: 'cube',
            relatedId: b.id,
          });
        });

      // Notifikasi Stok Rendah
      barang
        .filter(b => b.stok < 10)
        .forEach(b => {
          const notifId = `barang_low_${b.id}`;
          notifications.push({
            id: notifId,
            type: 'barang',
            title: 'Stok Rendah',
            message: `${b.nama} tersisa ${b.stok} unit`,
            time: this.getTimeAgo(b.updated_at || b.created_at),
            isRead: this.readNotificationIds.has(notifId),
            avatar: 'warning',
            relatedId: b.id,
          });
        });

      // Remove self-created transaction notifications
      // Pemasok shouldn't see notifications for transactions they created

      notifications.sort((a, b) => this.parseTimeAgo(a.time) - this.parseTimeAgo(b.time));
      this.notifications = notifications;
      return notifications;
    } catch (error) {
      console.error('Error loading pemasok notifications:', error);
      return [];
    }
  }

  private formatCurrency(amount: number): string {
    if (!amount || isNaN(amount)) return 'Rp0';
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(amount);
  }

  async loadNotificationsForPelanggan(token: string, userId: number): Promise<Notification[]> {
    await this.loadReadStatus();
    
    try {
      const pelangganData = await apiService.getPelangganByUserId(token, userId);
      if (!pelangganData?.id) return [];

      // Use Promise.allSettled to handle individual API failures gracefully
      const results = await Promise.allSettled([
        apiService.getAllRequestBarang(token),
        apiService.getAllBarang(token),
        apiService.getAllTransaksi(token),
      ]);

      const requestBarang = results[0].status === 'fulfilled' ? results[0].value : [];
      const barang = results[1].status === 'fulfilled' ? results[1].value : [];
      const transaksi = results[2].status === 'fulfilled' ? results[2].value : [];

      const notifications: Notification[] = [];
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

      // Remove self-created request notifications
      // Pelanggan shouldn't see notifications for requests they created themselves
      // Only show status updates from admin/pemasok

      barang
        .filter(b => new Date(b.created_at) > sevenDaysAgo)
        .forEach(b => {
          const notifId = `barang_new_${b.id}`;
          notifications.push({
            id: notifId,
            type: 'barang',
            title: 'Barang Baru',
            message: `${b.nama} tersedia dengan harga ${this.formatCurrency(b.harga)}`,
            time: this.getTimeAgo(b.created_at),
            isRead: this.readNotificationIds.has(notifId),
            avatar: 'cube',
            relatedId: b.id,
          });
        });

      // Remove self-created transaction notifications
      // Pelanggan shouldn't see notifications for transactions they didn't initiate

      notifications.sort((a, b) => this.parseTimeAgo(a.time) - this.parseTimeAgo(b.time));
      this.notifications = notifications;
      return notifications;
    } catch (error) {
      console.error('Error loading pelanggan notifications:', error);
      return [];
    }
  }
}

export const notificationService = new NotificationService();