import React, { useState, useEffect } from 'react';
import { View, TouchableOpacity, TextInput, ActivityIndicator, ScrollView, Image, StyleSheet, Dimensions, KeyboardAvoidingView, Platform, Keyboard } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { apiService } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import { useAlertHelpers } from '../hooks/useAlertHelpers';
import { normalizePhoneNumber } from '../utils/phoneFormatter';
import { Text } from '../components/Text';
import { useThemeColor } from '../hooks/use-theme-color';

const { width, height } = Dimensions.get('window');

export default function LoginScreen() {
  const [no_telpon, setNoTelpon] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [focusedInput, setFocusedInput] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({ no_telpon: '', password: '' });
  const [keyboardVisible, setKeyboardVisible] = useState(false);
  const { login } = useAuth();
  const { showErrorAlert } = useAlertHelpers();

  const backgroundColor = useThemeColor({}, 'background');
  const surfaceColor = useThemeColor({}, 'surface');
  const surfaceSubduedColor = useThemeColor({}, 'surfaceSubdued');
  const textColor = useThemeColor({}, 'text');
  const textSubduedColor = useThemeColor({ light: '#64748B', dark: '#94A3B8' }, 'text');
  const placeholderColor = useThemeColor({ light: '#94A3B8', dark: '#64748B' }, 'text');
  const borderColor = useThemeColor({}, 'border');
  const inputBgColor = useThemeColor({ light: '#F1F5F9', dark: '#1E293B' }, 'background');
  const iconColor = useThemeColor({ light: '#94A3B8', dark: '#64748B' }, 'icon');
  const primaryColor = useThemeColor({ light: '#1976D2', dark: '#3B82F6' }, 'tint');
  const errorColor = useThemeColor({}, 'danger');
  const topCircleColor = useThemeColor({ light: '#E0F2FE', dark: '#1E3A8A' }, 'background');

  useEffect(() => {
    const keyboardDidShowListener = Keyboard.addListener('keyboardDidShow', () => {
      setKeyboardVisible(true);
    });
    const keyboardDidHideListener = Keyboard.addListener('keyboardDidHide', () => {
      setKeyboardVisible(false);
    });

    return () => {
      keyboardDidShowListener?.remove();
      keyboardDidHideListener?.remove();
    };
  }, []);

  const handleLogin = async () => {
    // Clear previous errors
    setErrors({ no_telpon: '', password: '' });

    // Validate inputs
    let hasError = false;
    const newErrors = { no_telpon: '', password: '' };

    if (!no_telpon) {
      newErrors.no_telpon = 'Nomor telepon harus diisi';
      hasError = true;
    }

    if (!password) {
      newErrors.password = 'Password harus diisi';
      hasError = true;
    }

    if (hasError) {
      setErrors(newErrors);
      return;
    }

    setIsLoading(true);
    try {
      // Normalize: +62 851-4741-4061 -> 0851474140611
      const phoneForLogin = normalizePhoneNumber(no_telpon);

      const response = await apiService.login(phoneForLogin, password);

      await login(response.token, {
        id: response.userId,
        role: response.role,
        no_telpon: no_telpon
      });

      switch (response.role) {
        case 'admin': router.replace('/admin/dashboard'); break;
        case 'pemasok': router.replace('/pemasok/dashboard'); break;
        case 'pelanggan': router.replace('/pelanggan/dashboard'); break;
        default: showErrorAlert('Role tidak dikenali'); return;
      }
    } catch (error) {
      setErrors({
        no_telpon: 'Periksa kembali nomor Anda',
        password: 'Password mungkin salah'
      });
    } finally {
      setIsLoading(false);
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
        bounces={false}
      >
        <View style={[styles.topCircle, { backgroundColor: topCircleColor }]} />

        <View style={[styles.logoWrapper, { backgroundColor: surfaceColor }]}>
          <Image
            source={require('../assets/images/logo-app.jpeg')}
            style={styles.logoImage}
          />
          <Text style={[styles.logoText, { color: textColor }]}>Catip</Text>
        </View>

        <View style={styles.illustrationBox}>
          <Image
            source={require('../assets/images/payment-method.png')}
            style={styles.illustrationImage}
            resizeMode="contain"
          />
        </View>

        <View style={[styles.headerTextSection]}>
          <Text style={[styles.title, { color: textColor }]}>Selamat Datang!</Text>
          <Text style={[styles.subtitle, { color: textSubduedColor }]}>Silakan masuk untuk melanjutkan akses penitipan barang Anda.</Text>
        </View>

        <View style={styles.inputContainer}>
          <Text style={[styles.label, { color: textSubduedColor }]}>Nomor Telepon</Text>
          <View style={[
            styles.inputField,
            { backgroundColor: inputBgColor, borderColor },
            focusedInput === 'phone' && [styles.inputActive, { borderColor: primaryColor, backgroundColor: surfaceColor }],
            errors.no_telpon && [styles.inputError, { borderColor: errorColor }]
          ]}>
            <Ionicons name="call-outline" size={20} color={focusedInput === 'phone' ? primaryColor : iconColor} />
            <TextInput
              style={[styles.textInput, { color: textColor }]}
              placeholder="08123456789"
              placeholderTextColor={placeholderColor}
              value={no_telpon}
              onChangeText={(v) => {
                setNoTelpon(v);
                if (errors.no_telpon) setErrors(p => ({ ...p, no_telpon: '' }));
              }}
              keyboardType="phone-pad"
              onFocus={() => setFocusedInput('phone')}
              onBlur={() => setFocusedInput(null)}
            />
          </View>
          {errors.no_telpon ? <Text style={[styles.errorHint, { color: errorColor }]}>{errors.no_telpon}</Text> : null}
        </View>

        <View style={styles.inputContainer}>
          <Text style={[styles.label, { color: textSubduedColor }]}>Password</Text>
          <View style={[
            styles.inputField,
            { backgroundColor: inputBgColor, borderColor },
            focusedInput === 'password' && [styles.inputActive, { borderColor: primaryColor, backgroundColor: surfaceColor }],
            errors.password && [styles.inputError, { borderColor: errorColor }]
          ]}>
            <Ionicons name="lock-closed-outline" size={20} color={focusedInput === 'password' ? primaryColor : iconColor} />
            <TextInput
              style={[styles.textInput, { color: textColor }]}
              placeholder="******"
              placeholderTextColor={placeholderColor}
              secureTextEntry={!showPassword}
              value={password}
              onChangeText={(v) => {
                setPassword(v);
                if (errors.password) setErrors(p => ({ ...p, password: '' }));
              }}
              onFocus={() => setFocusedInput('password')}
              onBlur={() => setFocusedInput(null)}
            />
            <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
              <Ionicons name={showPassword ? 'eye-off-outline' : 'eye-outline'} size={20} color={iconColor} />
            </TouchableOpacity>
          </View>
          {errors.password ? <Text style={[styles.errorHint, { color: errorColor }]}>{errors.password}</Text> : null}
        </View>

        <TouchableOpacity
          style={styles.forgotBtn}
          onPress={() => router.push('/forgot-password')}
        >
          <Text style={[styles.forgotText, { color: primaryColor }]}>Lupa Password?</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.mainButton, { backgroundColor: primaryColor, shadowColor: primaryColor }, isLoading && styles.buttonDisabled]}
          onPress={handleLogin}
          disabled={isLoading}
        >
          {isLoading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <>
              <Text style={styles.buttonText}>Login</Text>
            </>
          )}
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  contentContainer: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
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
  illustrationBox: {
    width: width,
    height: height * 0.25,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 15,
  },
  illustrationImage: {
    width: '85%',
    height: '100%',
  },
  headerTextSection: {
    width: '100%',
    paddingHorizontal: 30,
    marginBottom: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    paddingVertical: 10,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 15,
    marginTop: 8,
    textAlign: 'center',
    lineHeight: 22,
  },
  inputContainer: {
    width: width * 0.9,
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
    marginLeft: 4,
  },
  inputField: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    paddingHorizontal: 16,
    height: 56,
    borderWidth: 1.5,
  },
  inputActive: {
  },
  inputError: {
  },
  textInput: {
    flex: 1,
    marginLeft: 12,
    fontSize: 16,
    height: '100%',
  },
  errorHint: {
    fontSize: 12,
    marginTop: 6,
    marginLeft: 4,
  },
  forgotBtn: {
    width: width * 0.9,
    alignItems: 'flex-end',
    marginBottom: 24,
  },
  forgotText: {
    fontSize: 14,
    fontWeight: '600',
  },
  mainButton: {
    width: width * 0.9,
    height: 56,
    borderRadius: 16,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
    shadowOpacity: 0.3,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
});