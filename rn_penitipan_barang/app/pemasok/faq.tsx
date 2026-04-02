import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  TextInput,
  StyleSheet,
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
      "Catip adalah aplikasi untuk mengelola penitipan barang di warung-warung. Sebagai pemasok, Anda dapat mengelola pelanggan, barang, memproses permintaan barang, mencatat transaksi, dan memantau lokasi toko pelanggan secara real-time.",
  },
  {
    id: 2,
    category: "Dashboard",
    question: "Apa saja yang ditampilkan di Dashboard?",
    answer:
      "Dashboard menampilkan statistik lengkap meliputi total pelanggan, permintaan barang, dan transaksi. Terdapat juga menu utama untuk akses cepat, fitur tracking lokasi toko pelanggan, dan notifikasi untuk update terbaru dari sistem.",
  },
  {
    id: 3,
    category: "Dashboard",
    question: "Bagaimana cara menggunakan fitur tracking lokasi?",
    answer:
      "Di Dashboard, tap card 'Tracking Lokasi Toko' untuk membuka peta interaktif yang menampilkan lokasi semua toko pelanggan Anda. Sistem menggunakan location tracking real-time untuk membantu Anda memantau dan mengunjungi toko partner.",
  },
  {
    id: 4,
    category: "Pelanggan",
    question: "Bagaimana cara mengelola data pelanggan?",
    answer:
      "Buka menu Pelanggan untuk melihat semua pelanggan Anda. Anda dapat menambah pelanggan baru dengan tombol +, melihat detail termasuk informasi toko, mengedit data, atau menghapus pelanggan. Setiap pelanggan memiliki data lengkap termasuk koordinat lokasi toko.",
  },
  {
    id: 5,
    category: "Pelanggan",
    question: "Bagaimana cara menambah pelanggan baru?",
    answer:
      "Tap tombol + di menu Pelanggan, lalu isi formulir dengan data lengkap pelanggan termasuk nama, kontak, alamat, dan informasi toko/warung. Pastikan data lokasi toko diisi dengan benar untuk fitur tracking lokasi.",
  },
  {
    id: 6,
    category: "Barang",
    question: "Bagaimana cara mengelola katalog barang?",
    answer:
      "Menu Barang memungkinkan Anda mengelola katalog produk lengkap. Tambah barang baru dengan foto, nama, harga, stok, dan kategori. Anda dapat mengedit informasi, mengatur status ketersediaan, dan memantau barang yang paling banyak direquest pelanggan.",
  },
  {
    id: 7,
    category: "Permintaan",
    question: "Bagaimana cara memproses permintaan barang dari pelanggan?",
    answer:
      "Buka menu Permintaan untuk melihat semua request dari pelanggan. Anda dapat melihat detail permintaan, menyetujui dengan membuat transaksi langsung, atau menolak dengan memberikan alasan. Status permintaan akan otomatis terupdate ke pelanggan.",
  },
  {
    id: 8,
    category: "Permintaan",
    question: "Apa arti status permintaan barang?",
    answer:
      "Pending: Permintaan baru yang menunggu persetujuan Anda. Proses: Permintaan yang sedang Anda proses menjadi transaksi. Dibatalkan: Permintaan yang ditolak. Selesai: Permintaan yang telah selesai diproses dan menjadi transaksi.",
  },
  {
    id: 9,
    category: "Transaksi",
    question: "Bagaimana cara membuat transaksi?",
    answer:
      "Ada dua cara: 1) Otomatis dari permintaan pelanggan - buka detail permintaan lalu tap 'Proses Permintaan'. 2) Manual - tap tombol + di menu Transaksi, pilih pelanggan, tanggal, dan barang. Anda bisa menyimpan sebagai draft atau langsung memproses.",
  },
  {
    id: 10,
    category: "Transaksi",
    question: "Apa itu sistem draft transaksi?",
    answer:
      "Draft adalah transaksi yang belum final dan masih bisa diedit. Gunakan 'Simpan Draft' untuk menyimpan transaksi sementara, lalu lanjutkan nanti. Draft tidak akan terkirim ke pelanggan sampai Anda menekan tombol 'Proses'.",
  },
  {
    id: 11,
    category: "Transaksi",
    question: "Bagaimana cara memantau status transaksi?",
    answer:
      "Menu Transaksi menampilkan semua transaksi dengan status: Draft (belum final), Belum Diantar (siap dikirim), Dalam Perjalanan (sedang diantar), Menunggu Bayar (sampai tujuan, menunggu pembayaran), Selesai (transaksi selesai).",
  },
  {
    id: 12,
    category: "Transaksi",
    question: "Bagaimana cara mengedit transaksi?",
    answer:
      "Hanya transaksi dengan status Draft yang bisa diedit. Buka detail transaksi draft, lalu tap tombol Edit. Anda dapat mengubah tanggal, pelanggan, atau item barang. Untuk mengubah jumlah barang, tap item atau long press untuk multi-select.",
  },
  {
    id: 13,
    category: "Laporan",
    question: "Fitur apa saja yang tersedia di menu Laporan?",
    answer:
      "Menu Laporan memiliki dua tab: Statistik menampilkan ringkasan pendapatan, transaksi, pelanggan, dan opsi export CSV. Tab Analisis menampilkan pelanggan terbaik berdasarkan jumlah transaksi untuk membantu strategi bisnis Anda.",
  },
  {
    id: 14,
    category: "Laporan",
    question: "Bagaimana cara export data laporan?",
    answer:
      "Di tab Statistik menu Laporan, tersedia opsi export ke file CSV: Laporan Transaksi (data transaksi Anda) dan Data Pelanggan (informasi pelanggan Anda). File akan tersimpan otomatis di perangkat untuk analisis lebih lanjut.",
  },
  {
    id: 15,
    category: "Map Tracking",
    question: "Bagaimana cara menggunakan Map Tracking?",
    answer:
      "Buka menu Map Tracking atau tap card tracking di Dashboard. Peta akan menampilkan lokasi semua toko pelanggan Anda dengan marker biru. Tap pada item di list bawah untuk zoom ke lokasi toko tertentu di peta.",
  },
  {
    id: 16,
    category: "Map Tracking",
    question: "Mengapa beberapa toko tidak muncul di peta?",
    answer:
      "Toko hanya muncul di peta jika data koordinat lokasi (latitude/longitude) sudah diisi dengan benar. Pastikan saat menambah atau mengedit pelanggan, informasi alamat dan koordinat toko sudah lengkap dan akurat.",
  },
  {
    id: 17,
    category: "Notifikasi",
    question: "Bagaimana sistem notifikasi bekerja?",
    answer:
      "Sistem akan mengirim notifikasi otomatis untuk aktivitas penting seperti permintaan barang baru dari pelanggan, perubahan status transaksi, atau update sistem. Badge merah di icon notifikasi menunjukkan jumlah notifikasi yang belum dibaca.",
  },
  {
    id: 18,
    category: "Pengaturan",
    question: "Bagaimana cara mengubah profil pemasok?",
    answer:
      "Masuk ke menu Settings untuk melihat informasi profil Anda. Untuk mengubah data lengkap seperti nama, alamat, nomor telepon, hubungi admin karena perubahan data pemasok memerlukan verifikasi untuk menjaga integritas sistem.",
  },
  {
    id: 19,
    category: "Tips",
    question: "Tips untuk menggunakan aplikasi secara efisien?",
    answer:
      "Gunakan fitur draft untuk transaksi yang belum final, manfaatkan Map Tracking untuk merencanakan kunjungan toko, aktifkan notifikasi untuk respon cepat permintaan pelanggan, dan gunakan laporan analisis untuk memahami pelanggan terbaik Anda.",
  },
  {
    id: 20,
    category: "Troubleshooting",
    question: "Apa yang harus dilakukan jika ada masalah teknis?",
    answer:
      "Coba refresh halaman dengan menarik ke bawah (pull to refresh), pastikan koneksi internet stabil, atau restart aplikasi. Untuk masalah Map Tracking, pastikan GPS aktif. Jika masalah berlanjut, hubungi admin untuk bantuan teknis.",
  },
];

const categories = [
  "Semua",
  "Umum",
  "Dashboard",
  "Pelanggan",
  "Barang",
  "Permintaan",
  "Transaksi",
  "Laporan",
  "Map Tracking",
  "Notifikasi",
  "Pengaturan",
  "Tips",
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
  const textColor = useThemeColor({}, 'text');
  const textSubduedColor = useThemeColor({ light: '#94A3B8', dark: '#94A3B8' }, 'text');
  const borderColor = useThemeColor({}, 'border');
  const surfaceColor = useThemeColor({}, 'surface');
  const primaryColor = useThemeColor({ light: '#2196F3', dark: '#3B82F6' }, 'tint');
  const searchBg = useThemeColor({ light: '#FFFFFF', dark: '#1E293B' }, 'surface');

  const toggleExpanded = (id: number) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setExpandedItem(expandedItem === id ? null : id);
  };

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
      <View style={[styles.searchContainer, { backgroundColor: searchBg, borderColor: isSearchFocused ? primaryColor : borderColor }]}>
        <Ionicons name="search" size={20} color={textSubduedColor} />
        <TextInput
          style={[styles.searchInput, { color: textColor }]}
          placeholder="Cari Pertanyaan"
          placeholderTextColor={textSubduedColor}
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
                  selectedCategory === cat && { borderBottomColor: primaryColor },
                ]}
              >
                <Text
                  style={[
                    styles.categoryTabText,
                    { color: textSubduedColor },
                    selectedCategory === cat && { color: primaryColor, fontWeight: '700' },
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
              <View key={item.id} style={[styles.accordionItem, { borderBottomColor: borderColor }]}>
                <TouchableOpacity
                  onPress={() => toggleExpanded(item.id)}
                  style={styles.accordionHeader}
                  activeOpacity={0.6}
                >
                  <View style={styles.questionWrapper}>
                    <Text
                      style={[
                        styles.questionText,
                        { color: isDark ? '#E2E8F0' : '#334155' },
                        isOpen && { color: primaryColor, fontWeight: '600' },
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
                    <Text style={[styles.answerText, { color: isDark ? '#94A3B8' : '#64748B' }]}>{item.answer}</Text>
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
    borderColor: '#2196F3',
  },
  searchInput: {
    flex: 1,
    marginLeft: 12,
    fontSize: 16,
  },
  headerControls: {
    paddingTop: 0,
    paddingLeft: 20,
    paddingRight: 20,
    justifyContent: "space-between",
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
  categoryTabActive: {},
  categoryTabText: {
    fontSize: 14,
    fontWeight: "500",
  },
  categoryTabTextActive: {},
  listContainer: {
    paddingHorizontal: 20,
  },
  accordionItem: {
    borderBottomWidth: 1,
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
  questionTextOpen: {},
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
