// Helper functions untuk menggunakan CustomAlert via AlertContext
// Import useAlert dari AlertContext di component yang menggunakan functions ini

type ShowAlertFn = (config: {
  title?: string;
  message?: string;
  buttons?: Array<{
    text: string;
    onPress?: () => void;
    style?: 'default' | 'cancel' | 'destructive';
  }>;
  type?: 'info' | 'success' | 'error' | 'warning' | 'confirm';
}) => void;

export const createAlertHelpers = (showAlert: ShowAlertFn) => ({
  showComingSoonAlert: (featureName?: string) => {
    showAlert({
      title: 'Fitur Belum Tersedia',
      message: `${featureName ? `Fitur ${featureName}` : 'Fitur ini'} sedang dalam pengembangan dan akan segera tersedia.`,
      type: 'info',
      buttons: [{ text: 'OK' }],
    });
  },

  showErrorAlert: (errorMessage?: string) => {
    showAlert({
      title: 'Terjadi Kesalahan',
      message: errorMessage || 'Terjadi kesalahan pada sistem. Silakan coba lagi nanti.',
      type: 'error',
      buttons: [{ text: 'OK' }],
    });
  },

  showSuccessAlert: (message: string, onPress?: () => void) => {
    showAlert({
      title: 'Berhasil',
      message,
      type: 'success',
      buttons: [{ text: 'OK', onPress }],
    });
  },

  showConfirmAlert: (
    title: string,
    message: string,
    onConfirm: () => void,
    onCancel?: () => void
  ) => {
    showAlert({
      title,
      message,
      type: 'confirm',
      buttons: [
        { text: 'Batal', style: 'cancel', onPress: onCancel },
        { text: 'OK', onPress: onConfirm },
      ],
    });
  },

  showNetworkErrorAlert: () => {
    showAlert({
      title: 'Koneksi Bermasalah',
      message: 'Tidak dapat terhubung ke server. Pastikan koneksi internet Anda stabil dan backend server berjalan.',
      type: 'error',
      buttons: [{ text: 'OK' }],
    });
  },

  showValidationErrorAlert: (errors: string[]) => {
    showAlert({
      title: 'Data Tidak Valid',
      message: `Mohon periksa kembali:\n• ${errors.join('\n• ')}`,
      type: 'warning',
      buttons: [{ text: 'OK' }],
    });
  },
});