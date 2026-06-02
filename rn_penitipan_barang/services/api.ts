import { Platform } from 'react-native';
import Constants from 'expo-constants';

// Import untuk menangani token expired
let authContextRef: any = null;

export const setAuthContextRef = (ref: any) => {
  authContextRef = ref;
};

const getApiBaseUrl = () => {
  if (__DEV__) {
    if (Platform.OS === 'web') {
      return 'http://localhost:3000/api';
    }

    return 'http://192.168.100.106:3000/api';
  }
  return 'https://your-production-api.com/api';
};

const API_BASE_URL = getApiBaseUrl();

// Helper untuk generate image URL
export const getImageUrl = (imagePath: string | null | undefined): string | null => {
  if (!imagePath) return null;

  // Jika sudah full URL, return as is
  if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
    return imagePath;
  }

  // Jika path relatif, gabungkan dengan base URL
  const baseUrl = API_BASE_URL.replace('/api', ''); // Remove /api suffix
  return `${baseUrl}${imagePath}`;
};

interface LoginResponse {
  message: string;
  token: string;
  userId: number;
  role: string;
}

interface RequestBarang {
  id_request_barang: number;
  pelanggan_id: number;
  nama_barang?: string;
  tanggal_request?: string;
  tanggal_pengiriman_diinginkan?: string;
  jumlah_dibutuhkan?: number;
  harga_estimasi?: number;
  status: 'draft' | 'pending' | 'proses' | 'dibatalkan' | 'selesai';
  catatan_admin?: string;
  created_at: string;
  updated_at: string;
  pelanggan_nama?: string;
  nama_toko?: string;
  pemasok_id?: number;
  pemasok_nama?: string;
  items?: any[];
  total_nominal?: number;
}

interface ApiError {
  message: string;
}

class ApiService {
  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const url = `${API_BASE_URL}${endpoint}`;

    console.log('🔗 API Request:', url);
    console.log('📤 Request body:', options.body);

    if (options.body) {
      try {
        const parsedBody = JSON.parse(options.body);
        console.log('📤 Parsed body:', parsedBody);
        Object.entries(parsedBody).forEach(([key, value]) => {
          console.log(`  ${key}: '${value}' (${typeof value}) - ${value ? '✅' : '❌'}`);
        });
      } catch (e) {
        console.log('📤 Body parsing failed:', e.message);
      }
    }

    const config: RequestInit = {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        ...options.headers,
      },
      ...options,
    };

    console.log('📤 Request headers:', config.headers);

    try {
      console.log('⏳ Fetching...');
      const response = await fetch(url, config);

      console.log('📡 Response status:', response.status);

      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        const text = await response.text();
        console.error('Non-JSON response:', text.substring(0, 200));
        throw new Error('Server mengembalikan response yang tidak valid');
      }

      const data = await response.json();
      console.log('📦 Response data:', data);

      if (!response.ok) {
        console.log('❌ API Response Error:', {
          status: response.status,
          statusText: response.statusText,
          url: url,
          data: data
        });

        if ((response.status === 401 || response.status === 403) && !endpoint.includes('/users/login')) {
          console.log('🔒 Token expired or unauthorized');

          // Trigger token expired modal if auth context is available
          if (authContextRef && authContextRef.handleTokenExpired) {
            authContextRef.handleTokenExpired();
          }
        }
        
        // Provide more specific error messages based on status code
        let errorMessage = data.message || 'Terjadi kesalahan pada server';
        if (response.status === 404) {
          errorMessage = 'Data tidak ditemukan';
        } else if (response.status === 500) {
          errorMessage = 'Terjadi kesalahan pada server. Silakan coba lagi.';
        } else if (response.status === 400) {
          errorMessage = data.message || 'Data yang dikirim tidak valid';
        }
        
        throw new Error(errorMessage);
      }

      return data;
    } catch (error) {
      if (error instanceof Error) {
        console.error('❌ API Request Error:', {
          url,
          error: error.message,
          name: error.name
        });

        if (error.message === 'Network request failed' || error.name === 'TypeError') {
          throw new Error('Tidak dapat terhubung ke server. Pastikan backend berjalan dan HP terhubung ke WiFi yang sama.');
        }

        throw error;
      }
      throw new Error('Tidak dapat terhubung ke server');
    }
  }

  private getAuthHeaders(token: string) {
    return {
      'Authorization': `Bearer ${token}`,
    };
  }

  // Auth
  async login(no_telpon: string, password: string): Promise<LoginResponse> {
    return this.request<LoginResponse>('/users/login', {
      method: 'POST',
      body: JSON.stringify({ no_telpon, password }),
    });
  }

  async resetPassword(no_telpon: string): Promise<any> {
    return this.request('/users/reset-password', {
      method: 'POST',
      body: JSON.stringify({ no_telpon }),
    });
  }

  async sendOTP(no_telpon: string): Promise<any> {
    return this.request('/users/send-otp', {
      method: 'POST',
      body: JSON.stringify({ no_telpon }),
    });
  }

  async sendOTPEmail(email: string): Promise<any> {
    return this.request('/users/send-otp', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  }

  async verifyOTP(no_telpon: string, otp: string): Promise<any> {
    return this.request('/users/verify-otp', {
      method: 'POST',
      body: JSON.stringify({ no_telpon, otp }),
    });
  }

  async verifyOTPEmail(email: string, otp: string): Promise<any> {
    return this.request('/users/verify-otp', {
      method: 'POST',
      body: JSON.stringify({ email, otp }),
    });
  }

  async resetPasswordWithOTP(no_telpon: string, otp: string, new_password: string): Promise<any> {
    // This endpoint now returns error since admin handles password reset
    return this.request('/users/reset-password-otp', {
      method: 'POST',
      body: JSON.stringify({ no_telpon, otp, new_password }),
    });
  }

  async resetPasswordWithOTPEmail(email: string, otp: string, new_password: string): Promise<any> {
    // This endpoint now returns error since admin handles password reset
    return this.request('/users/reset-password-otp', {
      method: 'POST',
      body: JSON.stringify({ email, otp, new_password }),
    });
  }

  // Profile
  async getProfileStatus(token: string): Promise<any> {
    return this.request('/profile/profile-status', {
      headers: this.getAuthHeaders(token),
    });
  }

  // Users (Admin only)
  async getAllUsers(token: string): Promise<any[]> {
    return this.request('/users', {
      headers: this.getAuthHeaders(token),
    });
  }

  async createUser(token: string, userData: any): Promise<any> {
    return this.request('/users', {
      method: 'POST',
      headers: this.getAuthHeaders(token),
      body: JSON.stringify(userData),
    });
  }

  async deleteUser(token: string, userId: number): Promise<any> {
    return this.request(`/users/${userId}`, {
      method: 'DELETE',
      headers: this.getAuthHeaders(token),
    });
  }

  // Penitip
  async createPenitip(token: string, penitipData: any): Promise<any> {
    return this.request('/penitip', {
      method: 'POST',
      headers: this.getAuthHeaders(token),
      body: JSON.stringify(penitipData),
    });
  }

  async createPemasokWithUser(token: string, pemasokData: any): Promise<any> {
    console.log('🔄 API Service - createPemasokWithUser called');
    console.log('📊 Data received:', pemasokData);
    console.log('🔑 Token:', token ? 'Present' : 'Missing');

    // Validasi data sebelum dikirim
    const requiredFields = ['no_telpon', 'email', 'password', 'nama', 'jenis_kelamin', 'alamat', 'tgl_lahir'];
    const missingFields = requiredFields.filter(field => {
      const value = pemasokData[field];
      if (field === 'jenis_kelamin') {
        return !value || !['laki_laki', 'perempuan'].includes(value);
      }
      return !value || (typeof value === 'string' && value.trim() === '');
    });

    if (missingFields.length > 0) {
      console.log('❌ Missing fields in API service:', missingFields);
      console.log('❌ Field values:', requiredFields.map(field => `${field}: '${pemasokData[field]}'`));
      throw new Error(`Data tidak lengkap: ${missingFields.join(', ')}`);
    }

    return this.request('/penitip/with-user', {
      method: 'POST',
      headers: this.getAuthHeaders(token),
      body: JSON.stringify(pemasokData),
    });
  }

  async getAllPemasok(token: string): Promise<any[]> {
    return this.request('/penitip', {
      headers: this.getAuthHeaders(token),
    });
  }

  async getPenitipByUserId(token: string, userId: number): Promise<any> {
    console.log('🔍 getPenitipByUserId called with:', { token: token ? 'exists' : 'null', userId, userIdType: typeof userId });

    // Validate userId is a number
    if (typeof userId !== 'number' || isNaN(userId)) {
      throw new Error(`Invalid userId: expected number, got ${typeof userId} (${userId})`);
    }

    try {
      return await this.request(`/penitip/user/${userId}`, {
        headers: this.getAuthHeaders(token),
      });
    } catch (error) {
      // Jika penitip tidak ditemukan, return null instead of throwing error
      if (error instanceof Error && error.message.includes('Data tidak ditemukan')) {
        console.log('ℹ️ Penitip tidak ditemukan untuk userId:', userId);
        return null;
      }
      throw error;
    }
  }

  async getPemasokDetail(token: string, userId: number): Promise<any> {
    return this.request(`/penitip/user/${userId}`, {
      headers: this.getAuthHeaders(token),
    });
  }

  async getPemasokById(token: string, pemasokId: number): Promise<any> {
    return this.request(`/penitip/${pemasokId}`, {
      headers: this.getAuthHeaders(token),
    });
  }

  async deletePemasok(token: string, pemasokId: number): Promise<any> {
    return this.request(`/penitip/${pemasokId}`, {
      method: 'DELETE',
      headers: this.getAuthHeaders(token),
    });
  }

  async togglePemasokStatus(token: string, profileId: number, status: string): Promise<any> {
    return this.request(`/penitip/${profileId}/toggle-status`, {
      method: 'PATCH',
      headers: this.getAuthHeaders(token),
      body: JSON.stringify({ status }),
    });
  }

  async updatePemasokStatus(token: string, pemasokId: number, status: string): Promise<any> {
    return this.request(`/penitip/${pemasokId}/toggle-status`, {
      method: 'PATCH',
      headers: this.getAuthHeaders(token),
      body: JSON.stringify({ status }),
    });
  }

  async updatePemasok(token: string, pemasokId: number, pemasokData: any): Promise<any> {
    console.log('🔄 API Service - updatePemasok called');
    console.log('📊 Data received:', pemasokData);
    console.log('🔑 Token:', token ? 'Present' : 'Missing');

    // Remove password from update data if it's empty
    const updateData = { ...pemasokData };
    if (!updateData.password || updateData.password.trim() === '') {
      delete updateData.password;
    }

    return this.request(`/penitip/user/${pemasokId}`, {
      method: 'PUT',
      headers: this.getAuthHeaders(token),
      body: JSON.stringify(updateData),
    });
  }

  // Pelanggan
  async createPelanggan(token: string, pelangganData: any): Promise<any> {
    return this.request('/pelanggan', {
      method: 'POST',
      headers: this.getAuthHeaders(token),
      body: JSON.stringify(pelangganData),
    });
  }

  async createPelangganWithUser(token: string, pelangganData: any): Promise<any> {
    console.log('🔄 API Service - createPelangganWithUser called');
    console.log('📊 Data received:', pelangganData);
    console.log('🔑 Token:', token ? 'Present' : 'Missing');

    // Validasi data sebelum dikirim
    const requiredFields = ['no_telpon', 'email', 'password', 'nama', 'jenis_kelamin', 'alamat', 'tgl_lahir', 'pemasok_id'];
    const missingFields = requiredFields.filter(field => {
      const value = pelangganData[field];
      if (field === 'jenis_kelamin') {
        return !value || !['laki_laki', 'perempuan'].includes(value);
      }
      if (field === 'pemasok_id') {
        return !value;
      }
      return !value || (typeof value === 'string' && value.trim() === '');
    });

    if (missingFields.length > 0) {
      console.log('❌ Missing fields in API service:', missingFields);
      console.log('❌ Field values:', requiredFields.map(field => `${field}: '${pelangganData[field]}'`));
      throw new Error(`Data tidak lengkap: ${missingFields.join(', ')}`);
    }

    return this.request('/pelanggan/with-user', {
      method: 'POST',
      headers: this.getAuthHeaders(token),
      body: JSON.stringify(pelangganData),
    });
  }

  async getAllPelanggan(token: string): Promise<any[]> {
    return this.request('/pelanggan', {
      headers: this.getAuthHeaders(token),
    });
  }

  async getPelangganByUserId(token: string, userId: number): Promise<any> {
    console.log('🔍 getPelangganByUserId called with:', { token: token ? 'exists' : 'null', userId, userIdType: typeof userId });

    // Validate userId is a number
    if (typeof userId !== 'number' || isNaN(userId)) {
      throw new Error(`Invalid userId: expected number, got ${typeof userId} (${userId})`);
    }

    try {
      return await this.request(`/pelanggan/user/${userId}`, {
        headers: this.getAuthHeaders(token),
      });
    } catch (error) {
      // Jika pelanggan tidak ditemukan, return null instead of throwing error
      if (error instanceof Error && error.message.includes('Data tidak ditemukan')) {
        console.log('ℹ️ Pelanggan tidak ditemukan untuk userId:', userId);
        return null;
      }
      throw error;
    }
  }

  async getPelangganDetail(token: string, userId: number): Promise<any> {
    return this.request(`/pelanggan/user/${userId}`, {
      headers: this.getAuthHeaders(token),
    });
  }

  async deletePelanggan(token: string, pelangganId: number): Promise<any> {
    return this.request(`/pelanggan/${pelangganId}`, {
      method: 'DELETE',
      headers: this.getAuthHeaders(token),
    });
  }

  async togglePelangganStatus(token: string, profileId: number, status: string): Promise<any> {
    return this.request(`/pelanggan/${profileId}/toggle-status`, {
      method: 'PATCH',
      headers: this.getAuthHeaders(token),
      body: JSON.stringify({ status }),
    });
  }

  async updatePelangganStatus(token: string, pelangganId: number, status: string): Promise<any> {
    return this.request(`/pelanggan/${pelangganId}/toggle-status`, {
      method: 'PATCH',
      headers: this.getAuthHeaders(token),
      body: JSON.stringify({ status }),
    });
  }

  async updatePelanggan(token: string, pelangganId: number, pelangganData: any): Promise<any> {
    console.log('🔄 API Service - updatePelanggan called');
    console.log('📊 Data received:', pelangganData);
    console.log('🔑 Token:', token ? 'Present' : 'Missing');

    // Remove password from update data if it's empty
    const updateData = { ...pelangganData };
    if (!updateData.password || updateData.password.trim() === '') {
      delete updateData.password;
    }

    return this.request(`/pelanggan/user/${pelangganId}`, {
      method: 'PUT',
      headers: this.getAuthHeaders(token),
      body: JSON.stringify(updateData),
    });
  }

  // Barang
  async getAllBarang(token: string): Promise<any[]> {
    return this.request('/barang', {
      headers: this.getAuthHeaders(token),
    });
  }

  async getBarangById(token: string, id: number): Promise<any> {
    return this.request(`/barang/${id}`, {
      headers: this.getAuthHeaders(token),
    });
  }

  async createBarang(token: string, barangData: any, imageUri?: string): Promise<any> {
    const formData = new FormData();
    formData.append('nama', barangData.nama);
    formData.append('harga', barangData.harga.toString());
    formData.append('stok', barangData.stok.toString());
    if (barangData.kategori) formData.append('kategori', barangData.kategori);
    if (barangData.deskripsi) formData.append('deskripsi', barangData.deskripsi);
    if (barangData.status) formData.append('status', barangData.status);

    if (imageUri) {
      const filename = imageUri.split('/').pop() || 'photo.jpg';
      const match = /\.([\w]+)$/.exec(filename);
      const type = match ? `image/${match[1]}` : 'image/jpeg';

      formData.append('foto', {
        uri: imageUri,
        name: filename,
        type: type,
      } as any);
    }

    const url = `${API_BASE_URL}/barang`;
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
      body: formData,
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || 'Gagal membuat barang');
    }
    return data;
  }

  async updateBarang(token: string, id: number, barangData: any, imageUri?: string): Promise<any> {
    const formData = new FormData();
    formData.append('nama', barangData.nama);
    formData.append('harga', barangData.harga.toString());
    formData.append('stok', barangData.stok.toString());
    if (barangData.kategori) formData.append('kategori', barangData.kategori);
    if (barangData.deskripsi) formData.append('deskripsi', barangData.deskripsi);
    if (barangData.status) formData.append('status', barangData.status);

    if (imageUri) {
      const filename = imageUri.split('/').pop() || 'photo.jpg';
      const match = /\.([\w]+)$/.exec(filename);
      const type = match ? `image/${match[1]}` : 'image/jpeg';

      formData.append('foto', {
        uri: imageUri,
        name: filename,
        type: type,
      } as any);
    }

    const url = `${API_BASE_URL}/barang/${id}`;
    const response = await fetch(url, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
      body: formData,
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || 'Gagal update barang');
    }
    return data;
  }

  async deleteBarang(token: string, id: number): Promise<any> {
    return this.request(`/barang/${id}`, {
      method: 'DELETE',
      headers: this.getAuthHeaders(token),
    });
  }

  async getBarangDetail(token: string, id: number): Promise<any> {
    return this.getBarangById(token, id);
  }

  async getPopularBarang(token: string, limit: number = 5): Promise<any[]> {
    return this.request(`/barang/popular?limit=${limit}`, {
      headers: this.getAuthHeaders(token),
    });
  }

  async getLatestBarang(token: string, limit: number = 5): Promise<any[]> {
    return this.request(`/barang/latest?limit=${limit}`, {
      headers: this.getAuthHeaders(token),
    });
  }

  // Request Barang (Penerimaan)
  async getAllRequestBarang(token: string): Promise<RequestBarang[]> {
    try {
      return this.request('/request-barang', {
        headers: this.getAuthHeaders(token),
      });
    } catch (error) {
      console.error('Error loading request-barang:', error);
      // Return empty array instead of throwing error to prevent app crash
      return [];
    }
  }

  async getRequestBarangById(token: string, id: number): Promise<RequestBarang> {
    return this.request(`/request-barang/${id}`, {
      headers: this.getAuthHeaders(token),
    });
  }

  async getRequestBarangByPelanggan(token: string, pelangganId: number): Promise<RequestBarang[]> {
    return this.request(`/request-barang/pelanggan/${pelangganId}`, {
      headers: this.getAuthHeaders(token),
    });
  }

  async createRequestBarang(token: string, requestData: any): Promise<RequestBarang> {
    return this.request('/request-barang', {
      method: 'POST',
      headers: this.getAuthHeaders(token),
      body: JSON.stringify(requestData),
    });
  }

  async updateRequestBarangStatus(token: string, id: number, status: string, catatan_admin?: string): Promise<any> {
    console.log('🔄 updateRequestBarangStatus called:', { id, status, catatan_admin });
    const body = { status, catatan_admin: catatan_admin || '' };
    console.log('📤 Body to send:', body);
    return this.request(`/request-barang/${id}/status`, {
      method: 'PATCH',
      headers: this.getAuthHeaders(token),
      body: JSON.stringify(body),
    });
  }

  async cancelRequestBarang(token: string, id: number): Promise<any> {
    return this.request(`/request-barang/${id}/cancel`, {
      method: 'PATCH',
      headers: this.getAuthHeaders(token),
    });
  }

  async updateRequestBarang(token: string, id: number, requestData: any): Promise<any> {
    return this.request(`/request-barang/${id}`, {
      method: 'PUT',
      headers: this.getAuthHeaders(token),
      body: JSON.stringify(requestData),
    });
  }

  async deleteRequestBarang(token: string, id: number): Promise<any> {
    return this.request(`/request-barang/${id}`, {
      method: 'DELETE',
      headers: this.getAuthHeaders(token),
    });
  }

  // Toko/Warung endpoints
  async getAllToko(token: string): Promise<any[]> {
    return this.request('/warung', {
      headers: this.getAuthHeaders(token),
    });
  }

  async getTokoById(token: string, id: number): Promise<any> {
    return this.request(`/warung/${id}`, {
      headers: this.getAuthHeaders(token),
    });
  }

  async createToko(token: string, tokoData: any): Promise<any> {
    return this.request('/warung', {
      method: 'POST',
      headers: this.getAuthHeaders(token),
      body: JSON.stringify(tokoData),
    });
  }

  async updateToko(token: string, id: number, tokoData: any): Promise<any> {
    return this.request(`/warung/${id}`, {
      method: 'PUT',
      headers: this.getAuthHeaders(token),
      body: JSON.stringify(tokoData),
    });
  }

  async deleteToko(token: string, id: number): Promise<any> {
    return this.request(`/warung/${id}`, {
      method: 'DELETE',
      headers: this.getAuthHeaders(token),
    });
  }

  async getAllWarung(token: string): Promise<any[]> {
    return this.getAllToko(token);
  }

  // Penitipan endpoints
  async getAllPenitipan(token: string): Promise<any[]> {
    return this.request('/penitipan', {
      headers: this.getAuthHeaders(token),
    });
  }

  async getPenitipanByPenitip(token: string, penitipId: number): Promise<any[]> {
    return this.request(`/penitipan/penitip/${penitipId}`, {
      headers: this.getAuthHeaders(token),
    });
  }

  async createPenitipan(token: string, penitipanData: any): Promise<any> {
    return this.request('/penitipan', {
      method: 'POST',
      headers: this.getAuthHeaders(token),
      body: JSON.stringify(penitipanData),
    });
  }

  async updatePenitipan(token: string, id: number, penitipanData: any): Promise<any> {
    return this.request(`/penitipan/${id}`, {
      method: 'PUT',
      headers: this.getAuthHeaders(token),
      body: JSON.stringify(penitipanData),
    });
  }

  async deletePenitipan(token: string, id: number): Promise<any> {
    return this.request(`/penitipan/${id}`, {
      method: 'DELETE',
      headers: this.getAuthHeaders(token),
    });
  }

  // Transaksi endpoints
  async getAllTransaksi(token: string): Promise<any[]> {
    return this.request('/transaksi', {
      headers: this.getAuthHeaders(token),
    });
  }

  async getTransaksiById(token: string, id: number): Promise<any> {
    return this.request(`/transaksi/${id}`, {
      headers: this.getAuthHeaders(token),
    });
  }

  async createTransaksi(token: string, transaksiData: any): Promise<any> {
    return this.request('/transaksi', {
      method: 'POST',
      headers: this.getAuthHeaders(token),
      body: JSON.stringify(transaksiData),
    });
  }

  async updateTransaksi(token: string, id: number, transaksiData: any): Promise<any> {
    return this.request(`/transaksi/${id}`, {
      method: 'PUT',
      headers: this.getAuthHeaders(token),
      body: JSON.stringify(transaksiData),
    });
  }

  async updateStatusTransaksi(token: string, id: number, status: string): Promise<any> {
    return this.request(`/transaksi/${id}/status`, {
      method: 'PATCH',
      headers: this.getAuthHeaders(token),
      body: JSON.stringify({ status }),
    });
  }

  async deleteTransaksi(token: string, id: number, requestId?: number): Promise<any> {
    const body = requestId ? { request_id: requestId } : {};
    return this.request(`/transaksi/${id}`, {
      method: 'DELETE',
      headers: this.getAuthHeaders(token),
      body: Object.keys(body).length > 0 ? JSON.stringify(body) : undefined,
    });
  }

  // Pengantaran endpoints
  async getAllPengantaran(token: string): Promise<any[]> {
    return this.request('/pengantaran', {
      headers: this.getAuthHeaders(token),
    });
  }

  async getPengantaranByPemasok(token: string, pemasokId: number): Promise<any[]> {
    return this.request(`/pengantaran/pemasok/${pemasokId}`, {
      headers: this.getAuthHeaders(token),
    });
  }

  async getPengantaranById(token: string, id: number): Promise<any> {
    return this.request(`/pengantaran/${id}`, {
      headers: this.getAuthHeaders(token),
    });
  }

  async getPengantaranByPelanggan(token: string, pelangganId: number): Promise<any[]> {
    return this.request(`/pengantaran/pelanggan/${pelangganId}`, {
      headers: this.getAuthHeaders(token),
    });
  }

  async getPengantaranDetail(token: string, id: number): Promise<any> {
    return this.request(`/pengantaran/${id}`, {
      headers: this.getAuthHeaders(token),
    });
  }

  async createPengantaran(token: string, pengantaranData: any): Promise<any> {
    return this.request('/pengantaran', {
      method: 'POST',
      headers: this.getAuthHeaders(token),
      body: JSON.stringify(pengantaranData),
    });
  }

  async updatePengantaranStatus(token: string, id: number, status: string): Promise<any> {
    return this.request(`/pengantaran/${id}/status`, {
      method: 'PATCH',
      headers: this.getAuthHeaders(token),
      body: JSON.stringify({ status }),
    });
  }

  async deletePengantaran(token: string, id: number): Promise<any> {
    return this.request(`/pengantaran/${id}`, {
      method: 'DELETE',
      headers: this.getAuthHeaders(token),
    });
  }

  // Map Tracking endpoints
  async getAllMapLocations(token: string): Promise<any[]> {
    return this.request('/map-tracking/locations', {
      headers: this.getAuthHeaders(token),
    });
  }

  async getLocationById(token: string, id: number): Promise<any> {
    return this.request(`/map-tracking/locations/${id}`, {
      headers: this.getAuthHeaders(token),
    });
  }

  async getLocationWithDetails(token: string, id: number): Promise<any> {
    return this.request(`/map-tracking/locations/${id}/details`, {
      headers: this.getAuthHeaders(token),
    });
  }

  async updateLocation(token: string, id: number, latitude: number, longitude: number): Promise<any> {
    return this.request(`/map-tracking/locations/${id}`, {
      method: 'PATCH',
      headers: this.getAuthHeaders(token),
      body: JSON.stringify({ latitude, longitude }),
    });
  }

  // Update lokasi realtime pemasok
  async updateLokasiPemasok(token: string, pemasokId: number, latitude: number, longitude: number): Promise<any> {
    return this.request(`/penitip/${pemasokId}/lokasi`, {
      method: 'PATCH',
      headers: this.getAuthHeaders(token),
      body: JSON.stringify({ latitude, longitude }),
    });
  }

  // Update lokasi realtime pelanggan
  async updateLokasiPelanggan(token: string, pelangganId: number, latitude: number, longitude: number): Promise<any> {
    return this.request(`/pelanggan/${pelangganId}/lokasi`, {
      method: 'PATCH',
      headers: this.getAuthHeaders(token),
      body: JSON.stringify({ latitude, longitude }),
    });
  }

  // Update status pengantaran di transaksi
  async updateStatusPengantaran(token: string, transaksiId: string, status: string): Promise<any> {
    return this.request(`/transaksi/${transaksiId}/status-pengantaran`, {
      method: 'PATCH',
      headers: this.getAuthHeaders(token),
      body: JSON.stringify({ status_pengantaran: status }),
    });
  }

  // Upload bukti pengantaran
  async uploadBuktiPengantaran(token: string, id: number, formData: FormData): Promise<any> {
    const url = `${API_BASE_URL}/pengantaran/${id}/bukti`;
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
      body: formData,
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || 'Gagal mengupload bukti pengantaran');
    }
    return data;
  }

  // Upload bukti pengantaran langsung ke transaksi
  async uploadBuktiTransaksi(token: string, transaksiId: number, imageUri: string): Promise<any> {
    const formData = new FormData();
    const filename = imageUri.split('/').pop() || 'bukti.jpg';
    const match = /\.([\\w]+)$/.exec(filename);
    const type = match ? `image/${match[1]}` : 'image/jpeg';

    formData.append('bukti', {
      uri: imageUri,
      name: filename,
      type: type,
    } as any);

    const url = `${API_BASE_URL}/transaksi/${transaksiId}/bukti-pengantaran`;
    
    console.log('📤 Upload bukti URL:', url);
    console.log('📤 FormData keys:', Object.keys(formData));
    
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          // Don't set Content-Type for FormData, let browser set it with boundary
        },
        body: formData,
      });

      console.log('📡 Upload response status:', response.status);
      console.log('📡 Upload response headers:', response.headers);
      
      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        const text = await response.text();
        console.error('❌ Non-JSON response from upload:', text.substring(0, 500));
        throw new Error('Server mengembalikan response yang tidak valid');
      }

      const data = await response.json();
      console.log('📦 Upload response data:', data);
      
      if (!response.ok) {
        throw new Error(data.message || 'Gagal mengupload bukti pengantaran');
      }
      return data;
    } catch (error) {
      console.error('❌ Upload bukti error:', error);
      throw error;
    }
  }

  // Send OTP via Email
  async sendOTPEmail(email: string): Promise<any> {
    return this.request('/users/send-otp', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  }
}

export const apiService = new ApiService();
export default apiService;