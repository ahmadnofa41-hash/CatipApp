import React from 'react';
import { View, Text, TouchableOpacity, ScrollView, Image, StyleSheet, useColorScheme } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useThemeColor } from '../hooks/use-theme-color';

export default function AboutScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  
  const backgroundColor = useThemeColor({}, 'background');
  const surfaceColor = useThemeColor({}, 'surface');
  const textColor = useThemeColor({}, 'text');
  const textSubduedColor = useThemeColor({ light: '#666', dark: '#94A3B8' }, 'text');
  const borderColor = useThemeColor({}, 'border');
  const primaryColor = useThemeColor({ light: '#2196F3', dark: '#3B82F6' }, 'tint');
  return (
    <View style={[styles.container, { backgroundColor }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: surfaceColor, borderBottomColor: borderColor }]}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={primaryColor} />
        </TouchableOpacity>
        <View style={styles.headerContent}>
          <View style={styles.avatarContainer}>
            <Image 
              source={require('../assets/images/logo-app.jpeg')} 
              style={styles.logoImage}
              resizeMode="contain"
            />
          </View>
          <View style={styles.headerText}>
            <Text style={[styles.headerTitle, { color: textColor }]}>Catip: Catat Titipan</Text>
            <Text style={[styles.headerSubtitle, { color: textSubduedColor }]}>Detail</Text>
          </View>
        </View>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={[styles.sectionTitle, { color: textColor }]}>Tentang aplikasi ini</Text>
        
        <Text style={[styles.description, { color: textSubduedColor }]}>
          Aplikasi mobile untuk mengelola penitipan barang di warung dengan sistem yang mudah dan praktis.
        </Text>

        <Text style={[styles.description, { color: textSubduedColor }]}>
          Catip membantu admin, pemasok, dan pemilik warung dalam mengelola penitipan barang dengan lebih efisien dan terorganisir.
        </Text>

        <Text style={[styles.description, { color: textSubduedColor }]}>
          Dengan Catip, semua proses penitipan barang menjadi lebih mudah - mulai dari pencatatan, monitoring, hingga pelaporan dalam satu aplikasi.
        </Text>

        <Text style={[styles.featureTitle, { color: textColor }]}>• Kelola Data Penitipan</Text>
        <Text style={[styles.featureDescription, { color: textSubduedColor }]}>
          Catat dan pantau semua barang titipan dengan mudah. Kelola data pemasok, warung, dan transaksi dalam satu tempat.
        </Text>

        <Text style={[styles.featureTitle, { color: textColor }]}>• Monitoring Real-time</Text>
        <Text style={[styles.featureDescription, { color: textSubduedColor }]}>
          Pantau status penitipan dan penjualan barang secara real-time dengan notifikasi otomatis.
        </Text>

        <Text style={[styles.featureTitle, { color: textColor }]}>• Laporan Lengkap</Text>
        <Text style={[styles.featureDescription, { color: textSubduedColor }]}>
          Dapatkan laporan penjualan dan statistik penitipan yang akurat untuk membantu pengambilan keputusan bisnis.
        </Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
    borderBottomWidth: 1,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 20,
  },
  avatarContainer: {
    marginRight: 16,
  },
  logoImage: {
    width: 60,
    height: 60,
    borderRadius: 30,
  },
  headerText: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 16,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingVertical: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  description: {
    fontSize: 16,
    lineHeight: 24,
    marginBottom: 16,
    textAlign: 'justify',
  },
  featureTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginTop: 16,
    marginBottom: 8,
  },
  featureDescription: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 8,
    textAlign: 'justify',
  },
});