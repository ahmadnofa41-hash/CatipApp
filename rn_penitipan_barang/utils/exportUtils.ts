import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { Alert } from 'react-native';

/**
 * Format angka ke format Rupiah
 */
export const formatCurrency = (amount: number): string => {
    return `Rp ${amount.toLocaleString('id-ID')}`;
};

/**
 * Format tanggal ke format Indonesia (DD/MM/YYYY HH:mm)
 */
export const formatDate = (dateString: string): string => {
    if (!dateString) return '-';
    const date = new Date(dateString);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${day}/${month}/${year} ${hours}:${minutes}`;
};

/**
 * Escape CSV value — handle commas, quotes, and newlines
 */
const escapeCSV = (value: any): string => {
    if (value === null || value === undefined) return '';
    const str = String(value);
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
        return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
};

/**
 * Generate CSV string from headers and rows
 */
export const generateCSV = (headers: string[], rows: any[][]): string => {
    const headerLine = headers.map(escapeCSV).join(',');
    const dataLines = rows.map(row => row.map(escapeCSV).join(','));
    // BOM for Excel UTF-8 compatibility
    return '\uFEFF' + [headerLine, ...dataLines].join('\n');
};

/**
 * Export data ke CSV file dan share
 */
export const exportToCSV = async (
    filename: string,
    csvContent: string,
): Promise<void> => {
    try {
        const file = new File(Paths.cache, filename);

        // Delete file jika sudah ada untuk menghindari error "already exists"
        if (file.exists) {
            file.delete();
        }

        file.create();
        file.write(csvContent);

        const isSharingAvailable = await Sharing.isAvailableAsync();
        if (isSharingAvailable) {
            await Sharing.shareAsync(file.uri, {
                mimeType: 'text/csv',
                dialogTitle: `Export ${filename}`,
                UTI: 'public.comma-separated-values-text',
            });
        } else {
            Alert.alert(
                'Export Berhasil',
                `File telah disimpan di: ${file.uri}`,
            );
        }
    } catch (error) {
        console.error('Export error:', error);
        Alert.alert('Error', 'Gagal mengexport data. Silakan coba lagi.');
    }
};
