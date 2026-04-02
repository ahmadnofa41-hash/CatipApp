import React, { useState } from 'react';
import {
  View,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Image,
  Dimensions,
  KeyboardAvoidingView,
  Platform,
  useColorScheme
} from 'react-native';

const { width, height } = Dimensions.get('window');
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { apiService } from '../services/api';
import { useAlertHelpers } from '../hooks/useAlertHelpers';
import { Text } from '../components/Text';
import { useThemeColor } from '../hooks/use-theme-color';

export default function ForgotPasswordScreen() {
  const { showAlert, showSuccessAlert, showErrorAlert } = useAlertHelpers();
  const [step, setStep] = useState<'email' | 'otp' | 'adminContact'>('email');
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [adminWhatsApp, setAdminWhatsApp] = useState('081234567890'); // Default admin WA
  const [isLoading, setIsLoading] = useState(false);
  const [focusedInput, setFocusedInput] = useState<string | null>(null);
  const [error, setError] = useState('');

  const [countdown, setCountdown] = useState(60);
  const otpInputs = React.useRef<TextInput[]>([]);
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const backgroundColor = useThemeColor({}, 'background');
  const surfaceColor = useThemeColor({}, 'surface');
  const textColor = useThemeColor({}, 'text');
  const textSubduedColor = useThemeColor({ light: '#64748B', dark: '#94A3B8' }, 'text');
  const borderColor = useThemeColor({}, 'border');
  const inputBgColor = useThemeColor({ light: '#F1F5F9', dark: '#1E293B' }, 'background');
  const iconColor = useThemeColor({ light: '#94A3B8', dark: '#64748B' }, 'icon');
  const primaryColor = useThemeColor({ light: '#1976D2', dark: '#3B82F6' }, 'tint');
  const successColor = useThemeColor({}, 'success');
  const errorColor = useThemeColor({}, 'danger');
  const topCircleColor = useThemeColor({ light: '#E0F2FE', dark: '#1E3A8A' }, 'background');
  const backBtnBg = useThemeColor({ light: '#f8f9fa', dark: '#27272A' }, 'card');

  // Countdown timer untuk resend OTP
  React.useEffect(() => {
    if (step === 'otp' && countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [step, countdown]);

  const handleSendOTP = async () => {
    setError('');
    if (!email) {
      setError('Alamat email harus diisi');
      return;
    }

    // Validasi format email sederhana
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError('Format email tidak valid');
      return;
    }

    setIsLoading(true);
    try {
      const response = await apiService.sendOTPEmail(email);

      // Pindah ke step OTP dulu
      setStep('otp');
      setCountdown(60);

      // Baru tampilkan alert
      showSuccessAlert(`Kode OTP telah dikirim ke ${email}`);
    } catch (err: any) {
      setError(err.message || 'Email tidak terdaftar atau gagal mengirim OTP');
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOTP = async () => {
    setError('');
    const otpCode = otp.join('');

    if (otpCode.length !== 6) {
      showErrorAlert('Kode OTP harus diisi lengkap 6 digit');
      return;
    }

    setIsLoading(true);
    try {
      await apiService.verifyOTPEmail(email, otpCode);
      setStep('adminContact');
    } catch (err: any) {
      showErrorAlert(err.message || 'Kode OTP salah atau sudah kadaluarsa');
    } finally {
      setIsLoading(false);
    }
  };

  // Remove handleResetPassword function since it's no longer needed

  const handleResendOTP = async () => {
    if (countdown > 0) return;

    setIsLoading(true);
    try {
      await apiService.sendOTPEmail(email);

      setCountdown(60);
      setOtp(['', '', '', '', '', '']);

      showSuccessAlert('Kode OTP baru telah dikirim');
    } catch (err: any) {
      showErrorAlert(err.message || 'Gagal mengirim ulang OTP');
    } finally {
      setIsLoading(false);
    }
  };

  const handleOtpChange = (value: string, index: number) => {
    if (!/^[0-9]*$/.test(value)) return;

    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    if (error) setError('');

    // Auto focus next input
    if (value && index < 5) {
      otpInputs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyPress = (e: any, index: number) => {
    if (e.nativeEvent.key === 'Backspace' && !otp[index] && index > 0) {
      otpInputs.current[index - 1]?.focus();
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={[styles.container, { backgroundColor }]}
    >
      <ScrollView
        contentContainerStyle={styles.contentContainer}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.topCircle, { backgroundColor: topCircleColor }]} />

        {/* Back Button */}
        <TouchableOpacity
          onPress={() => router.back()}
          style={[styles.backButtonTop, { backgroundColor: backBtnBg }]}
        >
          <Ionicons name="chevron-back" size={24} color={primaryColor} />
        </TouchableOpacity>

        {/* Brand Logo */}
        <View style={[styles.logoWrapper, { backgroundColor: surfaceColor }]}>
          <Image
            source={require('../assets/images/logo-app.jpeg')}
            style={styles.logoImage}
          />
          <Text style={[styles.logoText, { color: textColor }]}>Catip</Text>
        </View>

        {/* Content Section */}
        <View style={styles.mainContent}>
          {step === 'email' && (
            <>
              <View style={styles.illustrationContainer}>
                <Image
                  source={require('../assets/images/password-manager.png')}
                  style={styles.illustrationImage}
                  resizeMode="contain"
                />
              </View>

              <View style={styles.textContainer}>
                <Text style={[styles.title, { color: textColor }]}>Lupa Password</Text>
                <Text style={[styles.subtitle, { color: textSubduedColor }]}>
                  Masukkan alamat email yang terdaftar. Kami akan mengirimkan kode OTP untuk verifikasi.
                </Text>
              </View>

              <View style={styles.formContainer}>
                <View style={styles.inputGroup}>
                  <Text variant="label" style={[styles.inputLabel, { color: textSubduedColor }]}>Alamat Email</Text>
                  <View style={[
                    styles.inputWrapper,
                    { backgroundColor: inputBgColor, borderColor },
                    focusedInput === 'email' && [styles.inputWrapperFocused, { borderColor: primaryColor, backgroundColor: surfaceColor }],
                    error ? [styles.inputWrapperError, { borderColor: errorColor }] : null
                  ]}>
                    <Ionicons name="mail-outline" size={20} color={focusedInput === 'email' ? primaryColor : iconColor} style={styles.inputIcon} />
                    <TextInput
                      style={[styles.input, { color: textColor }]}
                      placeholder="contoh@gmail.com"
                      placeholderTextColor="#CBD5E1"
                      value={email}
                      onChangeText={(val) => {
                        setEmail(val);
                        if (error) setError('');
                      }}
                      keyboardType="email-address"
                      autoCapitalize="none"
                      editable={!isLoading}
                      onFocus={() => setFocusedInput('email')}
                      onBlur={() => setFocusedInput(null)}
                    />
                  </View>
                  {error ? <Text style={[styles.errorText, { color: errorColor }]}>{error}</Text> : null}
                </View>
              </View>

              <View style={styles.actionContainer}>
                <TouchableOpacity
                  style={[styles.nextButton, { backgroundColor: primaryColor, shadowColor: primaryColor }, isLoading && styles.disabledButton]}
                  onPress={handleSendOTP}
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <ActivityIndicator color="white" size="small" />
                  ) : (
                    <Text style={styles.nextButtonText}>Kirim OTP</Text>
                  )}
                </TouchableOpacity>
              </View>
            </>
          )}

          {step === 'otp' && (
            <>
              <View style={styles.textContainer}>
                <Ionicons name="mail-outline" size={60} color={primaryColor} style={{ marginBottom: 20 }} />
                <Text style={[styles.title, { color: textColor }]}>Masukkan Kode OTP</Text>
                <Text style={[styles.subtitle, { color: textSubduedColor }]}>
                  Kode verifikasi telah dikirim ke{'\n'}
                  <Text style={{ fontWeight: '600', color: textColor }}>{email}</Text>
                </Text>
              </View>

              <View style={styles.otpContainer}>
                {otp.map((digit, index) => (
                  <TextInput
                    key={index}
                    ref={(ref) => {
                      if (ref) otpInputs.current[index] = ref;
                    }}
                    style={[
                      styles.otpInput,
                      { backgroundColor: inputBgColor, borderColor, color: textColor },
                      digit && [styles.otpInputFilled, { borderColor: primaryColor, backgroundColor: surfaceColor }],
                      error && [styles.otpInputError, { borderColor: errorColor }]
                    ]}
                    value={digit}
                    onChangeText={(value) => handleOtpChange(value, index)}
                    onKeyPress={(e) => handleOtpKeyPress(e, index)}
                    keyboardType="number-pad"
                    maxLength={1}
                    editable={!isLoading}
                    selectTextOnFocus
                  />
                ))}
              </View>

              {error ? <Text style={[styles.errorTextCenter, { color: errorColor }]}>{error}</Text> : null}

              <View style={styles.resendContainer}>
                <Text style={[styles.resendText, { color: textSubduedColor }]}>Tidak menerima kode? </Text>
                <TouchableOpacity
                  onPress={handleResendOTP}
                  disabled={countdown > 0 || isLoading}
                >
                  <Text style={[
                    styles.resendLink,
                    { color: primaryColor },
                    (countdown > 0 || isLoading) && styles.resendLinkDisabled
                  ]}>
                    {countdown > 0 ? `Kirim ulang (${countdown}s)` : 'Kirim ulang'}
                  </Text>
                </TouchableOpacity>
              </View>

              <TouchableOpacity
                onPress={() => {
                  setStep('email');
                  setOtp(['', '', '', '', '', '']);
                  setError('');
                }}
                style={styles.changeNumberButton}
              >
                <Text style={[styles.changeNumberText, { color: primaryColor }]}>Ubah Email</Text>
              </TouchableOpacity>

              <View style={styles.actionContainer}>
                <TouchableOpacity
                  style={[styles.nextButton, { backgroundColor: primaryColor, shadowColor: primaryColor }, isLoading && styles.disabledButton]}
                  onPress={handleVerifyOTP}
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <ActivityIndicator color="white" size="small" />
                  ) : (
                    <Text style={styles.nextButtonText}>Verifikasi</Text>
                  )}
                </TouchableOpacity>
              </View>
            </>
          )}

          {step === 'adminContact' && (
            <>
              <View style={styles.textContainer}>
                <Ionicons name="checkmark-circle" size={60} color={successColor} style={{ marginBottom: 20 }} />
                <Text style={[styles.title, { color: textColor }]}>OTP Berhasil Diverifikasi</Text>
                <Text style={[styles.subtitle, { color: textSubduedColor }]}>
                  Password baru akan dikirim oleh admin melalui WhatsApp. Silakan hubungi admin di nomor berikut:
                </Text>
              </View>

              <View style={styles.whatsappContainer}>
                <View style={[styles.whatsappCard, { backgroundColor: surfaceColor, borderColor, shadowColor: borderColor }]}>
                  <Ionicons name="logo-whatsapp" size={40} color={successColor} />
                  <Text style={[styles.whatsappTitle, { color: textColor }]}>Admin WhatsApp</Text>
                  <Text style={[styles.whatsappNumber, { color: successColor }]}>{adminWhatsApp}</Text>

                  <TouchableOpacity
                    style={[styles.whatsappButton, { backgroundColor: successColor, shadowColor: successColor }]}
                    onPress={() => {
                      const message = encodeURIComponent(`Halo Admin, saya telah memverifikasi OTP untuk reset password. Mohon bantuan untuk mendapatkan password baru. Email: ${email}`);
                      const whatsappUrl = `whatsapp://send?phone=${adminWhatsApp}&text=${message}`;
                      // You might want to use Linking.openURL(whatsappUrl) here
                      console.log('Opening WhatsApp:', whatsappUrl);
                    }}
                  >
                    <Ionicons name="logo-whatsapp" size={20} color="white" />
                    <Text style={styles.whatsappButtonText}>Hubungi Admin</Text>
                  </TouchableOpacity>
                </View>
              </View>

              <View style={styles.infoContainer}>
                <View style={styles.infoItem}>
                  <Ionicons name="information-circle-outline" size={20} color={primaryColor} />
                  <Text style={[styles.infoText, { color: textSubduedColor }]}>
                    Admin akan mengirimkan password baru melalui WhatsApp setelah memverifikasi identitas Anda
                  </Text>
                </View>
                <View style={styles.infoItem}>
                  <Ionicons name="time-outline" size={20} color={primaryColor} />
                  <Text style={[styles.infoText, { color: textSubduedColor }]}>
                    Proses ini biasanya memakan waktu 5-10 menit pada jam kerja
                  </Text>
                </View>
              </View>

              <TouchableOpacity
                style={[styles.backToLoginButton, { borderColor: primaryColor }]}
                onPress={() => router.replace('/login')}
              >
                <Text style={[styles.backToLoginText, { color: primaryColor }]}>Kembali ke Login</Text>
              </TouchableOpacity>
            </>
          )}
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>Butuh bantuan? Hubungi Admin</Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  contentContainer: {
    paddingBottom: 40,
    alignItems: 'center',
    paddingTop: 60,
  },
  topCircle: {
    position: 'absolute',
    top: -height * 0.15,
    right: -width * 0.1,
    width: width * 0.8,
    height: width * 0.8,
    borderRadius: width * 0.4,
    zIndex: -1,
  },
  backButtonTop: {
    position: 'absolute',
    top: Platform.OS === 'android' ? 50 : 60,
    left: 20,
    zIndex: 10,
    padding: 8,
    borderRadius: 20,
  },
  logoWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 60,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 50,
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 10,
  },
  logoImage: {
    width: 24,
    height: 24,
    borderRadius: 6,
  },
  logoText: {
    fontSize: 20,
    fontWeight: '800',
    marginLeft: 8,
    letterSpacing: 0.5,
  },
  mainContent: {
    width: '100%',
    alignItems: 'center',
  },
  illustrationContainer: {
    width: width,
    height: height * 0.25,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 20,
  },
  illustrationImage: {
    width: '80%',
    height: '100%',
  },
  textContainer: {
    alignItems: 'center',
    marginVertical: 30,
    paddingHorizontal: 30,
    width: '100%',
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    marginBottom: 12,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 15,
    textAlign: 'center',
    lineHeight: 22,
  },
  formContainer: {
    width: width * 0.9,
    marginBottom: 15,
  },
  inputGroup: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
    marginLeft: 4,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    paddingHorizontal: 16,
    height: 56,
    borderWidth: 1.5,
  },
  inputIcon: {
    marginRight: 12,
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: '#1E293B',
    height: '100%',
  },
  inputWrapperFocused: {
  },
  inputWrapperError: {
  },
  errorText: {
    color: '#EF4444',
    fontSize: 12,
    marginTop: 6,
    marginLeft: 4,
  },
  actionContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    width: width * 0.9,
    marginTop: 20,
  },
  backButton: {
    paddingVertical: 12,
    paddingHorizontal: 20,
  },
  backButtonText: {
    fontWeight: '600',
    fontSize: 14,
  },
  nextButton: {
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 16,
    width: width * 0.9,
    alignItems: 'center',
    elevation: 8,
    shadowOpacity: 0.3,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
  },
  nextButtonText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 16,
  },
  disabledButton: {
    opacity: 0.6,
  },
  footer: {
    marginTop: 40,
    paddingBottom: 20,
  },
  footerText: {
    fontSize: 12,
    color: '#94A3B8',
  },
  otpContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 10,
    marginVertical: 30,
  },
  otpInput: {
    width: 50,
    height: 56,
    borderWidth: 1.5,
    borderRadius: 12,
    textAlign: 'center',
    fontSize: 24,
    fontWeight: '600',
  },
  otpInputFilled: {
  },
  otpInputError: {
  },
  errorTextCenter: {
    color: '#EF4444',
    fontSize: 12,
    textAlign: 'center',
    marginTop: -15,
    marginBottom: 15,
  },
  resendContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  resendText: {
    color: '#64748B',
    fontSize: 14,
  },
  resendLink: {
    color: '#1976D2',
    fontSize: 14,
    fontWeight: '600',
  },
  resendLinkDisabled: {
    color: '#94A3B8',
  },
  changeNumberButton: {
    marginTop: 10,
    paddingVertical: 12,
  },
  changeNumberText: {
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
  },
  eyeButton: {
    padding: 5,
  },
  fullButton: {
    width: width * 0.9,
    backgroundColor: '#1976D2',
    height: 56,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 10,
    elevation: 8,
    shadowColor: '#1976D2',
    shadowOpacity: 0.3,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
  },
  whatsappContainer: {
    width: width * 0.9,
    marginVertical: 20,
  },
  whatsappCard: {
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    elevation: 4,
    shadowOpacity: 0.1,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 2 },
    borderWidth: 1,
  },
  whatsappTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0F172A',
    marginTop: 12,
    marginBottom: 8,
  },
  whatsappNumber: {
    fontSize: 20,
    fontWeight: '800',
    marginBottom: 20,
    letterSpacing: 1,
  },
  whatsappButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 25,
    elevation: 3,
    shadowOpacity: 0.3,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
  },
  whatsappButtonText: {
    color: 'white',
    fontWeight: '700',
    fontSize: 16,
    marginLeft: 8,
  },
  infoContainer: {
    width: width * 0.9,
    marginVertical: 20,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 16,
    paddingHorizontal: 16,
  },
  infoText: {
    flex: 1,
    fontSize: 14,
    color: '#64748B',
    lineHeight: 20,
    marginLeft: 12,
  },
  backToLoginButton: {
    marginTop: 20,
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 16,
    borderWidth: 2,
    backgroundColor: 'transparent',
    width: width * 0.9,
    alignItems: 'center',
  },
  backToLoginText: {
    fontWeight: '700',
    fontSize: 16,
  },
});