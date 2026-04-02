import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import AdminHeader from '../../components/AdminHeader';

export default function PanduanAdmin() {
  const panduanSections = [
    {
      title: 'Dashboard Admin',
      icon: 'speedometer-outline',
      items: [
        'Melihat statistik keseluruhan sistem',
        'Monitoring jumlah pemasok dan pelanggan',
        'Tracking permintaan barang',
        'Akses cepat ke semua menu utama'
      ]
    },
    {
      title: 'Manajemen User',
      icon: 'people-outline',
      items: [
        'Membuat akun pemasok dan pelanggan baru',
        'Mengatur role dan permission user',
        'Mengedit informasi user',
        'Menonaktifkan atau menghapus user'
      ]
    },
    {
      title: 'Manajemen Pemasok',
      icon: 'business-outline',
      items: [
        'Melihat daftar semua pemasok',
        'Mengelola profil pemasok',
        'Monitoring penitipan barang per pemasok',
        'Approve/reject pemasok baru'
      ]
    },
    {
      title: 'Manajemen Pelanggan',
      icon: 'storefront-outline',
      items: [
        'Melihat daftar semua pelanggan',
        'Mengelola profil pelanggan dan warung',
        'Monitoring penjualan per pelanggan',
        'Approve/reject pelanggan baru'
      ]
    },
    {
      title: 'Manajemen Barang',
      icon: 'cube-outline',
      items: [
        'Menambah kategori barang baru',
        'Mengatur harga dan stok barang',
        'Monitoring pergerakan barang',
        'Update informasi barang'
      ]
    },
    {
      title: 'Permintaan Barang',
      icon: 'mail-outline',
      items: [
        'Melihat semua request barang dari pelanggan',
        'Approve atau reject permintaan',
        'Mengirim notifikasi ke pemasok',
        'Tracking status permintaan'
      ]
    },
    {
      title: 'Laporan & Analitik',
      icon: 'bar-chart-outline',
      items: [
        'Generate laporan penjualan',
        'Analisis performa pemasok',
        'Statistik pelanggan aktif',
        'Export data ke Excel/PDF'
      ]
    },
    {
      title: 'Notifikasi',
      icon: 'notifications-outline',
      items: [
        'Menerima alert permintaan baru',
        'Notifikasi transaksi penting',
        'Update status sistem',
        'Pengingat tugas pending'
      ]
    }
  ];

  const tips = [
    {
      icon: 'bulb-outline',
      title: 'Tips Efisiensi',
      content: 'Gunakan fitur filter dan pencarian untuk menemukan data dengan cepat'
    },
    {
      icon: 'shield-checkmark-outline',
      title: 'Keamanan',
      content: 'Selalu logout setelah selesai menggunakan aplikasi'
    },
    {
      icon: 'time-outline',
      title: 'Monitoring',
      content: 'Cek dashboard secara berkala untuk update terbaru'
    }
  ];

  return (
    <View style={styles.container}>
      <AdminHeader title="Panduan Admin" borderBottom={true} />
      
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>

      {/* Welcome Section */}
      <View style={styles.welcomeSection}>
        <Ionicons name="book-outline" size={48} color="#1976D2" />
        <Text style={styles.welcomeTitle}>Panduan Lengkap Admin</Text>
        <Text style={styles.welcomeSubtitle}>
          Pelajari semua fitur dan cara menggunakan aplikasi Catip untuk mengelola penitipan barang
        </Text>
      </View>

      {/* Panduan Sections */}
      <View style={styles.sectionsContainer}>
        {panduanSections.map((section, index) => (
          <View key={index} style={styles.sectionCard}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionIconContainer}>
                <Ionicons name={section.icon} size={24} color="#1976D2" />
              </View>
              <Text style={styles.sectionTitle}>{section.title}</Text>
            </View>
            <View style={styles.sectionContent}>
              {section.items.map((item, itemIndex) => (
                <View key={itemIndex} style={styles.sectionItem}>
                  <Ionicons name="checkmark-circle" size={16} color="#4CAF50" />
                  <Text style={styles.sectionItemText}>{item}</Text>
                </View>
              ))}
            </View>
          </View>
        ))}
      </View>

      {/* Tips Section */}
      <View style={styles.tipsSection}>
        <Text style={styles.tipsSectionTitle}>Tips & Trik</Text>
        {tips.map((tip, index) => (
          <View key={index} style={styles.tipCard}>
            <View style={styles.tipIconContainer}>
              <Ionicons name={tip.icon} size={20} color="#FF9800" />
            </View>
            <View style={styles.tipContent}>
              <Text style={styles.tipTitle}>{tip.title}</Text>
              <Text style={styles.tipText}>{tip.content}</Text>
            </View>
          </View>
        ))}
      </View>

      {/* Contact Section */}
      <View style={styles.contactSection}>
        <Text style={styles.contactTitle}>Butuh Bantuan Lebih Lanjut?</Text>
        <Text style={styles.contactText}>
          Jika Anda mengalami kesulitan atau memiliki pertanyaan, silakan hubungi tim support kami.
        </Text>
        <TouchableOpacity style={styles.contactButton}>
          <Ionicons name="chatbubble-outline" size={20} color="white" />
          <Text style={styles.contactButtonText}>Hubungi Support</Text>
        </TouchableOpacity>
      </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  welcomeSection: {
    alignItems: 'center',
    paddingVertical: 30,
    paddingHorizontal: 20,
  },
  welcomeTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 16,
    marginBottom: 8,
    textAlign: 'center',
  },
  welcomeSubtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    lineHeight: 22,
  },
  sectionsContainer: {
    marginBottom: 30,
  },
  sectionCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#E3F2FD',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
  },
  sectionContent: {
    paddingLeft: 52,
  },
  sectionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  sectionItemText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 8,
    flex: 1,
    lineHeight: 18,
  },
  tipsSection: {
    marginBottom: 30,
  },
  tipsSectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  tipCard: {
    flexDirection: 'row',
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  tipIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FFF3E0',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  tipContent: {
    flex: 1,
  },
  tipTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  tipText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 18,
  },
  contactSection: {
    backgroundColor: '#F5F5F5',
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    marginBottom: 30,
  },
  contactTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
    textAlign: 'center',
  },
  contactText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 16,
  },
  contactButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1976D2',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
  },
  contactButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
});