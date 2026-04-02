import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  TextInput,
  StyleSheet,
  LayoutAnimation,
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
      "Catip adalah aplikasi untuk mengelola penitipan barang di warung. Sebagai pelanggan, Anda dapat mengelola warung, melihat barang titipan, membuat request barang baru kepada pemasok, dan memantau transaksi dengan sistem tracking real-time.",
  },
  {
    id: 2,
    category: "Dashboard",
    question: "Apa saja yang ada di Dashboard?",
    answer:
      "Dashboard menampilkan statistik permintaan dan transaksi Anda, barang-barang terbaru dari pemasok, akses cepat ke menu utama, dan informasi mitra pemasok. Terdapat juga notifikasi untuk update terbaru dari sistem.",
  },
  {
    id: 3,
    category: "Dashboard",
    question: "Bagaimana cara melihat statistik di Dashboard?",
    answer:
      "Di bagian atas Dashboard terdapat kartu statistik yang menampilkan total permintaan barang dan transaksi Anda. Data ini diperbarui secara real-time setiap kali ada aktivitas baru.",
  },
  {
    id: 4,
    category: "Barang",
    question: "Bagaimana cara melihat daftar barang?",
    answer:
      "Buka menu Barang dari dashboard untuk melihat semua barang yang tersedia dari pemasok. Anda dapat melihat detail barang, harga, stok, dan kategori. Gunakan fitur pencarian untuk menemukan barang tertentu dengan cepat.",
  },
  {
    id: 5,
    category: "Barang",
    question: "Bagaimana cara melihat detail barang?",
    answer:
      "Tap pada card barang yang ingin Anda lihat detailnya. Halaman detail akan menampilkan foto barang, nama, harga, stok tersedia, kategori, dan deskripsi lengkap barang tersebut dari pemasok.",
  },
  {
    id: 6,
    category: "Permintaan",
    question: "Bagaimana cara membuat permintaan barang baru?",
    answer:
      "Buka menu Permintaan, lalu tap tombol + di pojok kanan atas. Pilih tanggal pengiriman yang diinginkan, pilih barang dengan tap sekali untuk input jumlah langsung, atau long press untuk memilih multiple barang. Setelah selesai, tap tombol Proses untuk mengirim permintaan.",
  },
  {
    id: 7,
    category: "Permintaan",
    question: "Bagaimana cara memilih lebih dari satu barang?",
    answer:
      "Saat di halaman pilih barang, tekan dan tahan (long press) pada barang pertama untuk mengaktifkan mode multi-select. Kemudian tap barang-barang lain yang ingin ditambahkan. Setelah selesai, input jumlah untuk setiap barang yang dipilih.",
  },
  {
    id: 8,
    category: "Permintaan",
    question: "Apa arti status permintaan barang?",
    answer:
      "Draft: Permintaan belum dikirim, masih bisa diedit. Pending: Menunggu persetujuan pemasok. Proses: Sedang diproses oleh pemasok. Dibatalkan: Permintaan ditolak atau dibatalkan. Selesai: Permintaan telah selesai diproses dan barang sudah diterima.",
  },
  {
    id: 9,
    category: "Permintaan",
    question: "Bagaimana cara mengedit permintaan yang sudah dibuat?",
    answer:
      "Permintaan dengan status Draft masih bisa diedit. Buka detail permintaan, lalu tap tombol Edit. Untuk mengubah jumlah barang, tap pada item barang atau long press untuk memilih multiple items, lalu konfirmasi perubahan.",
  },
  {
    id: 10,
    category: "Permintaan",
    question: "Bagaimana cara menyimpan draft permintaan?",
    answer:
      "Saat membuat permintaan baru, gunakan tombol 'Simpan Draft' di bagian bawah. Draft akan tersimpan dan bisa dilanjutkan kapan saja. Permintaan draft tidak akan dikirim ke pemasok sampai Anda menekan tombol 'Proses'.",
  },
  {
    id: 11,
    category: "Transaksi",
    question: "Bagaimana cara memantau status transaksi?",
    answer:
      "Buka menu Transaksi untuk melihat semua transaksi Anda. Status meliputi: Belum Diantar (barang belum dikirim), Dalam Perjalanan (sedang diantar), Menunggu Bayar (barang sudah sampai, menunggu pembayaran), dan Selesai (transaksi selesai).",
  },
  {
    id: 12,
    category: "Transaksi",
    question: "Bagaimana cara melihat detail transaksi?",
    answer:
      "Tap pada card transaksi untuk melihat detail lengkap termasuk daftar barang, jumlah, harga, status pengantaran, informasi toko dan pemasok, serta riwayat perubahan status transaksi.",
  },
  {
    id: 13,
    category: "Laporan",
    question: "Apa saja yang tersedia di menu Laporan?",
    answer:
      "Menu Laporan memiliki dua tab: Statistik menampilkan ringkasan permintaan (pending, disetujui, ditolak) dan opsi export data. Tab Analisis menampilkan barang yang paling sering Anda request untuk membantu perencanaan stok warung.",
  },
  {
    id: 14,
    category: "Laporan",
    question: "Bagaimana cara export data laporan?",
    answer:
      "Di tab Statistik menu Laporan, tersedia opsi export ke file CSV: Laporan Request (semua data permintaan) dan Data Barang Direquest (ringkasan barang yang sering direquest). File akan tersimpan otomatis di perangkat Anda.",
  },
  {
    id: 15,
    category: "Pemasok",
    question: "Bagaimana cara melihat informasi pemasok?",
    answer:
      "Buka menu Pemasok dari dashboard atau tap card Mitra di dashboard untuk melihat informasi lengkap pemasok Anda, termasuk nama, kontak, alamat, dan status aktif. Anda dapat menghubungi pemasok melalui nomor telepon yang tertera.",
  },
  {
    id: 16,
    category: "Notifikasi",
    question: "Bagaimana sistem notifikasi bekerja?",
    answer:
      "Sistem akan mengirim notifikasi otomatis untuk update penting seperti perubahan status permintaan, konfirmasi transaksi, atau pengiriman barang. Badge merah di icon notifikasi menunjukkan jumlah notifikasi yang belum dibaca.",
  },
  {
    id: 17,
    category: "Pengaturan",
    question: "Bagaimana cara mengubah profil saya?",
    answer:
      "Masuk ke menu Settings untuk melihat informasi profil Anda. Untuk mengubah data lengkap seperti nama, alamat, nomor telepon, dan data warung, hubungi admin atau pemasok Anda karena perubahan ini memerlukan verifikasi.",
  },
  {
    id: 18,
    category: "Pengaturan",
    question: "Bagaimana cara mengatur notifikasi dan tema?",
    answer:
      "Di menu Settings, Anda dapat mengaktifkan/nonaktifkan notifikasi sistem dan beralih antara mode terang dan gelap. Pengaturan ini akan tersimpan otomatis dan berlaku untuk seluruh aplikasi.",
  },
  {
    id: 19,
    category: "Tips",
    question: "Bagaimana cara menggunakan aplikasi dengan efisien?",
    answer:
      "Gunakan fitur multi-select untuk memilih beberapa barang sekaligus, simpan draft untuk permintaan yang belum final, manfaatkan filter status untuk mencari transaksi/permintaan tertentu, dan aktifkan notifikasi untuk update real-time.",
  },
  {
    id: 20,
    category: "Troubleshooting",
    question: "Apa yang harus dilakukan jika data tidak muncul?",
    answer:
      "Coba refresh halaman dengan menarik ke bawah (pull to refresh), pastikan koneksi internet stabil, atau restart aplikasi. Jika masalah berlanjut, hubungi pemasok atau admin untuk bantuan teknis.",
  },
];

const categories = [
  "Semua",
  "Umum",
  "Dashboard",
  "Barang",
  "Permintaan",
  "Transaksi",
  "Laporan",
  "Pemasok",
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

  const backgroundColor = useThemeColor({}, 'background');
  const textColor = useThemeColor({}, 'text');
  const textSubduedColor = useThemeColor({ light: '#64748B', dark: '#94A3B8' }, 'text');
  const borderColor = useThemeColor({}, 'border');
  const surfaceColor = useThemeColor({}, 'surface');
  const primaryColor = useThemeColor({ light: '#2196F3', dark: '#3B82F6' }, 'tint');
  const inputBg = useThemeColor({}, 'background');
  const cardBg = useThemeColor({}, 'surface');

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

      <View style={[styles.searchContainer, { backgroundColor: cardBg, borderColor }, isSearchFocused && { borderColor: primaryColor }]}>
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
                    styles.categoryTabText, { color: textSubduedColor },
                    selectedCategory === cat && [styles.categoryTabTextActive, { color: primaryColor }],
                  ]}
                >
                  {cat}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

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
                        styles.questionText, { color: textColor },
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
                    color={isOpen ? primaryColor : borderColor}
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
