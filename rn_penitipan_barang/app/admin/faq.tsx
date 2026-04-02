import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  TextInput,
  StyleSheet,
  Platform,
  LayoutAnimation,
  useColorScheme,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import AdminHeader from "../../components/AdminHeader";
import { useThemeColor } from "../../hooks/use-theme-color";

const faqData = [
  {
    id: 1,
    category: "Umum",
    question: "Apa itu Catip?",
    answer:
      "Catip adalah aplikasi untuk mengelola penitipan barang di warung-warung dengan sistem role-based access control. Aplikasi ini membantu admin, pemasok, dan pelanggan dalam mengelola data penitipan barang secara efisien dengan fitur tracking lokasi real-time.",
  },
  {
    id: 2,
    category: "Dashboard",
    question: "Apa saja yang ditampilkan di Dashboard Admin?",
    answer:
      "Dashboard menampilkan statistik lengkap meliputi total pemasok, pelanggan, permintaan barang, dan transaksi. Terdapat juga barang terpopuler, akses cepat ke semua menu utama, dan notifikasi sistem untuk monitoring aktivitas real-time.",
  },
  {
    id: 3,
    category: "Pemasok",
    question: "Bagaimana cara mengelola data pemasok?",
    answer:
      "Buka menu Pemasok di dashboard. Anda dapat menambah pemasok baru dengan tombol +, melihat detail dengan tap pada item, mengedit informasi, atau menghapus data. Setiap pemasok memiliki profil lengkap dengan data kontak dan alamat untuk tracking lokasi.",
  },
  {
    id: 4,
    category: "Pelanggan",
    question: "Bagaimana cara mengelola data pelanggan dan toko?",
    answer:
      "Menu Pelanggan memungkinkan Anda mengelola data pelanggan beserta informasi toko/warung mereka. Tambah pelanggan baru dengan tombol +, lengkapi data pribadi dan data toko. Sistem akan otomatis menyimpan koordinat lokasi untuk tracking.",
  },
  {
    id: 5,
    category: "Barang",
    question: "Bagaimana cara mengelola katalog barang?",
    answer:
      "Menu Barang menyediakan manajemen lengkap katalog produk. Tambah barang baru dengan foto, nama, harga, stok, dan kategori. Anda dapat mengedit informasi, mengatur status ketersediaan, dan memantau barang yang paling banyak direquest pelanggan.",
  },
  {
    id: 6,
    category: "Permintaan",
    question: "Bagaimana cara mengelola permintaan barang dari pelanggan?",
    answer:
      "Menu Permintaan menampilkan semua request barang dari pelanggan dengan status Draft, Pending, Proses, Dibatalkan, atau Selesai. Anda dapat menyetujui, menolak, atau mengubah status permintaan. Setiap request menampilkan detail barang, jumlah, dan estimasi harga.",
  },
  {
    id: 7,
    category: "Transaksi",
    question: "Bagaimana cara memantau semua transaksi?",
    answer:
      "Menu Transaksi menampilkan riwayat lengkap semua transaksi antara pemasok dan pelanggan. Anda dapat melihat detail transaksi, nominal, tanggal, status, dan pihak yang terlibat. Gunakan filter untuk mencari transaksi berdasarkan kriteria tertentu.",
  },
  {
    id: 8,
    category: "Laporan",
    question: "Fitur apa saja yang tersedia di menu Laporan?",
    answer:
      "Menu Laporan menyediakan dua tab: Statistik dan Analisis. Tab Statistik menampilkan ringkasan data dan opsi export CSV untuk transaksi, pengguna, dan barang. Tab Analisis menampilkan barang terpopuler berdasarkan permintaan pelanggan.",
  },
  {
    id: 9,
    category: "Tracking",
    question: "Bagaimana cara menggunakan Map Tracking?",
    answer:
      "Menu Map Tracking menampilkan lokasi real-time semua pemasok, pelanggan, dan toko dalam peta interaktif. Gunakan tab untuk beralih antara Pemasok (ikon biru), Pelanggan (ikon hijau), dan Toko (ikon orange). Tap pada item di list untuk zoom ke lokasi di peta.",
  },
  {
    id: 10,
    category: "Tracking",
    question: "Apa arti warna marker di peta?",
    answer:
      "Marker biru menunjukkan lokasi pemasok, marker hijau untuk pelanggan, dan marker orange untuk toko/warung. Setiap marker dapat diklik untuk melihat informasi detail. Sistem melakukan refresh otomatis setiap 3 detik untuk update lokasi terbaru.",
  },
  {
    id: 11,
    category: "Notifikasi",
    question: "Bagaimana sistem notifikasi bekerja?",
    answer:
      "Sistem notifikasi otomatis memberitahu admin tentang aktivitas penting seperti permintaan barang baru, perubahan status transaksi, atau update dari pemasok/pelanggan. Badge merah di icon notifikasi menunjukkan jumlah notifikasi yang belum dibaca.",
  },
  {
    id: 12,
    category: "Export",
    question: "Bagaimana cara export data ke file CSV?",
    answer:
      "Di menu Laporan > tab Statistik, tersedia 3 opsi export: Laporan Transaksi (semua data transaksi), Data Pengguna (pemasok & pelanggan), dan Data Barang. File CSV akan otomatis tersimpan dengan nama yang mencantumkan tanggal export.",
  },
  {
    id: 13,
    category: "Pengaturan",
    question: "Apa saja yang bisa diatur di menu Settings?",
    answer:
      "Menu Settings menyediakan pengaturan notifikasi sistem, mode gelap/terang, akses ke bantuan (FAQ), informasi tentang aplikasi, dan opsi keluar dari akun. Semua preferensi akan tersimpan otomatis.",
  },
  {
    id: 14,
    category: "Keamanan",
    question: "Bagaimana cara menjaga keamanan akun admin?",
    answer:
      "Gunakan password yang kuat minimal 6 karakter dengan kombinasi huruf dan angka. Jangan bagikan kredensial login kepada orang lain. Sistem akan otomatis logout jika token kedaluwarsa. Selalu logout dari menu Settings saat selesai menggunakan aplikasi.",
  },
  {
    id: 15,
    category: "Troubleshooting",
    question: "Apa yang harus dilakukan jika data tidak muncul?",
    answer:
      "Coba refresh halaman dengan menarik ke bawah (pull to refresh) atau gunakan tombol refresh di Map Tracking. Pastikan koneksi internet stabil. Jika masalah berlanjut, coba logout dan login kembali, atau restart aplikasi.",
  },
];

const categories = [
  "Semua",
  "Umum",
  "Dashboard",
  "Pemasok",
  "Pelanggan",
  "Barang",
  "Permintaan",
  "Transaksi",
  "Laporan",
  "Tracking",
  "Notifikasi",
  "Export",
  "Pengaturan",
  "Keamanan",
  "Troubleshooting",
];

export default function FAQScreen() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Semua");
  const [expandedItem, setExpandedItem] = useState<number | null>(null);
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  
  const backgroundColor = useThemeColor({}, 'background');
  const surfaceColor = useThemeColor({}, 'surface');
  const textColor = useThemeColor({}, 'text');
  const textSubduedColor = useThemeColor({ light: '#64748B', dark: '#94A3B8' }, 'text');
  const borderColor = useThemeColor({}, 'border');
  const primaryColor = useThemeColor({ light: '#2196F3', dark: '#3B82F6' }, 'tint');
  const placeholderColor = useThemeColor({ light: '#666', dark: '#94A3B8' }, 'text');

  const toggleExpanded = (id: number) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setExpandedItem(expandedItem === id ? null : id);
  };

  // Logika filter (asumsi faqData tersedia)
  const filteredFAQ = faqData.filter((item) => {
    const matchesSearch = item.question
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    const matchesCategory =
      selectedCategory === "Semua" || item.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <View style={[styles.container, { backgroundColor }]}>
      <AdminHeader title="Bantuan" borderBottom={true} />
      
      {/* Search Bar */}
      <View style={[
        styles.searchContainer,
        { backgroundColor: surfaceColor, borderColor },
        isSearchFocused && [styles.searchContainerFocused, { borderColor: primaryColor }]
      ]}>
        <Ionicons name="search" size={20} color={placeholderColor} />
        <TextInput
          style={[styles.searchInput, { color: textColor }]}
          placeholder="Cari Pertanyaan"
          placeholderTextColor={placeholderColor}
          value={searchQuery}
          onChangeText={setSearchQuery}
          onFocus={() => setIsSearchFocused(true)}
          onBlur={() => setIsSearchFocused(false)}
        />
      </View>

      <ScrollView
        stickyHeaderIndices={[0]}
        showsVerticalScrollIndicator={false}
      >
        {/* Search & Filter Header (Sticky) */}
        <View style={[styles.headerControls, { backgroundColor, borderBottomColor: borderColor }]}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.categories}
          >
            {categories.map((cat) => (
              <TouchableOpacity
                key={cat}
                onPress={() => setSelectedCategory(cat)}
                style={[
                  styles.categoryTab,
                  selectedCategory === cat && [styles.categoryTabActive, { borderBottomColor: primaryColor }],
                ]}
              >
                <Text
                  style={[
                    styles.categoryTabText,
                    { color: textSubduedColor },
                    selectedCategory === cat && [styles.categoryTabTextActive, { color: primaryColor }],
                  ]}
                >
                  {cat}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Accordion List */}
        <View style={styles.listContainer}>
          {filteredFAQ.map((item) => {
            const isOpen = expandedItem === item.id;
            return (
              <View key={item.id} style={styles.accordionItem}>
                <TouchableOpacity
                  onPress={() => toggleExpanded(item.id)}
                  style={styles.accordionHeader}
                  activeOpacity={0.6}
                >
                  <View style={styles.questionWrapper}>
                    <Text
                      style={[
                        styles.questionText,
                        { color: textColor },
                        isOpen && [styles.questionTextOpen, { color: primaryColor }],
                      ]}
                    >
                      {item.question}
                    </Text>
                    {!isOpen && (
                      <Text style={[styles.categoryTag, { color: textSubduedColor }]}>{item.category}</Text>
                    )}
                  </View>
                  <Ionicons
                    name={isOpen ? "chevron-up" : "chevron-forward"}
                    size={20}
                    color={isOpen ? primaryColor : textSubduedColor}
                  />
                </TouchableOpacity>

                {isOpen && (
                  <View style={styles.answerWrapper}>
                    <Text style={[styles.answerText, { color: textSubduedColor }]}>{item.answer}</Text>
                    <View style={styles.feedbackRow}>
                      <Text style={[styles.feedbackText, { color: textSubduedColor }]}>
                        Apakah ini membantu?
                      </Text>
                      <TouchableOpacity style={styles.feedbackIcon}>
                        <Ionicons
                          name="thumbs-up-outline"
                          size={16}
                          color={textSubduedColor}
                        />
                      </TouchableOpacity>
                      <TouchableOpacity style={styles.feedbackIcon}>
                        <Ionicons
                          name="thumbs-down-outline"
                          size={16}
                          color={textSubduedColor}
                        />
                      </TouchableOpacity>
                    </View>
                  </View>
                )}
              </View>
            );
          })}
        </View>

        {/* Simple Footer Link */}
        <TouchableOpacity style={styles.contactFooter}>
          <Text style={[styles.contactFooterText, { color: textSubduedColor }]}>
            Gagal menemukan jawaban?{" "}
          </Text>
          <Text style={[styles.contactLink, { color: primaryColor }]}>Hubungi kami</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    marginTop: 13,
    marginBottom: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
  },
  searchContainerFocused: {
  },
  searchInput: {
    flex: 1,
    marginLeft: 12,
    fontSize: 16,
  },
  headerControls: {
    paddingTop: 0,
    paddingLeft:20,
    paddingRight:20,
    justifyContent:"space-between",
    paddingBottom: 2,
    borderBottomWidth: 1,
  },
  categories: {
    paddingVertical: 10,
  },
  categoryTab: {
    marginHorizontal: 15,
    paddingBottom: 8,
    borderBottomWidth: 2,
    borderBottomColor: "transparent",
  },
  categoryTabActive: {
  },
  categoryTabText: {
    fontSize: 14,
    fontWeight: "500",
  },
  categoryTabTextActive: {
    fontWeight: "700",
  },
  listContainer: {
    paddingHorizontal: 20,
  },
  accordionItem: {
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
  },
  accordionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 20,
  },
  questionWrapper: {
    flex: 1,
    paddingRight: 15,
  },
  questionText: {
    fontSize: 16,
    fontWeight: "500",
    lineHeight: 22,
  },
  questionTextOpen: {
    fontWeight: "600",
  },
  categoryTag: {
    fontSize: 12,
    marginTop: 4,
  },
  answerWrapper: {
    paddingBottom: 20,
    paddingRight: 20,
  },
  answerText: {
    fontSize: 15,
    lineHeight: 24,
  },
  feedbackRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 20,
  },
  feedbackText: {
    fontSize: 12,
    marginRight: 10,
  },
  feedbackIcon: {
    marginRight: 15,
  },
  contactFooter: {
    flexDirection: "row",
    justifyContent: "center",
    paddingVertical: 40,
  },
  contactFooterText: {
    fontSize: 14,
  },
  contactLink: {
    fontSize: 14,
    fontWeight: "700",
  },
});
