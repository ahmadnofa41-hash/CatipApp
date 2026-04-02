import React, { useState } from 'react';
import {
  View,
  TextInput,
  TouchableOpacity,
  TextInputProps,
  StyleSheet,
  useColorScheme,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Text } from './Text';
import { useThemeColor } from '../hooks/use-theme-color';

interface FormInputProps extends TextInputProps {
  label: string;
  error?: string;
  isPassword?: boolean;
  required?: boolean;
  icon?: string;
}

export const FormInput: React.FC<FormInputProps> = ({
  label,
  error,
  isPassword = false,
  required = false,
  icon,
  style,
  value,
  placeholder,
  ...props
}) => {
  const [showPassword, setShowPassword] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const colorScheme = useColorScheme();

  const backgroundColor = useThemeColor({}, 'surface');
  const textColor = useThemeColor({}, 'text');
  const labelColor = useThemeColor({}, 'text');
  const placeholderColor = useThemeColor({ light: '#94A3B8', dark: '#64748B' }, 'textMuted' as any);
  const borderColor = useThemeColor({}, 'border');
  const primaryColor = useThemeColor({ light: '#2196F3', dark: '#3B82F6' }, 'tint');
  const errorColor = useThemeColor({ light: '#EF4444', dark: '#F87171' }, 'danger');

  const getPlaceholder = () => {
    if (placeholder) return placeholder;
    if (label.toLowerCase().includes('nama')) return 'John Doe';
    if (label.toLowerCase().includes('email')) return 'john@example.com';
    if (label.toLowerCase().includes('telepon') || label.toLowerCase().includes('phone')) return '081234567890';
    if (label.toLowerCase().includes('alamat')) return 'Jl. Contoh No. 123';
    return label + (required ? ' *' : '');
  };

  return (
    <View style={styles.inputGroup}>
      {/* Label */}
      <Text style={[styles.inputLabel, { color: labelColor }]}>
        {label}{required && ' *'}
      </Text>
      
      <View style={isPassword ? styles.passwordContainer : styles.inputContainer}>
        <View style={[
          isPassword ? styles.passwordWrapper : styles.inputWrapper,
          { backgroundColor, borderColor },
          isFocused && { borderColor: primaryColor },
          error && { borderColor: errorColor }
        ]}>
          {icon && (
            <Ionicons
              name={icon as any}
              size={20}
              color={isFocused ? primaryColor : placeholderColor}
              style={styles.inputIcon}
            />
          )}
          <TextInput
            style={[
              isPassword ? styles.passwordInput : styles.input,
              { color: textColor },
              style,
            ]}
            placeholder={getPlaceholder()}
            placeholderTextColor={placeholderColor}
            secureTextEntry={isPassword && !showPassword}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            value={value}
            {...props}
          />
          {isPassword && (
            <TouchableOpacity
              style={styles.eyeButton}
              onPress={() => setShowPassword(!showPassword)}
            >
              <Ionicons
                name={showPassword ? 'eye-off' : 'eye'}
                size={20}
                color={placeholderColor}
              />
            </TouchableOpacity>
          )}
        </View>
      </View>
      {error && <Text style={[styles.errorText, { color: errorColor }]}>{error}</Text>}
    </View>
  );
};

interface FormTextAreaProps extends TextInputProps {
  label: string;
  error?: string;
  required?: boolean;
  icon?: string;
}

export const FormTextArea: React.FC<FormTextAreaProps> = ({
  label,
  error,
  required = false,
  icon,
  style,
  value,
  placeholder,
  ...props
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const backgroundColor = useThemeColor({}, 'surface');
  const textColor = useThemeColor({}, 'text');
  const labelColor = useThemeColor({}, 'text');
  const placeholderColor = useThemeColor({ light: '#94A3B8', dark: '#64748B' }, 'textMuted' as any);
  const borderColor = useThemeColor({}, 'border');
  const primaryColor = useThemeColor({ light: '#2196F3', dark: '#3B82F6' }, 'tint');
  const errorColor = useThemeColor({ light: '#EF4444', dark: '#F87171' }, 'danger');

  const getPlaceholder = () => {
    if (placeholder) return placeholder;
    if (label.toLowerCase().includes('deskripsi')) return 'Masukkan deskripsi detail...';
    if (label.toLowerCase().includes('catatan')) return 'Tambahkan catatan jika diperlukan';
    return label + (required ? ' *' : '');
  };

  return (
    <View style={styles.inputGroup}>
      {/* Label */}
      <Text style={[styles.inputLabel, { color: labelColor }]}>
        {label}{required && ' *'}
      </Text>
      
      <View style={styles.inputContainer}>
        <View style={[
          styles.inputWrapper,
          { backgroundColor, borderColor },
          isFocused && { borderColor: primaryColor },
          error && { borderColor: errorColor }
        ]}>
          {icon && (
            <Ionicons
              name={icon as any}
              size={20}
              color={isFocused ? primaryColor : placeholderColor}
              style={styles.inputIcon}
            />
          )}
          <TextInput
            style={[styles.textArea, { color: textColor }, style]}
            placeholder={getPlaceholder()}
            placeholderTextColor={placeholderColor}
            multiline
            textAlignVertical="top"
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            value={value}
            {...props}
          />
        </View>
      </View>
      {error && <Text style={[styles.errorText, { color: errorColor }]}>{error}</Text>}
    </View>
  );
};

interface FormPickerProps {
  label: string;
  value?: string;
  placeholder?: string;
  onPress: () => void;
  error?: string;
  required?: boolean;
  icon?: string;
}

export const FormPicker: React.FC<FormPickerProps> = ({
  label,
  value,
  placeholder,
  onPress,
  error,
  required = false,
  icon,
}) => {
  const displayText = value || placeholder || 'Pilih Jenis Kelamin';
  const backgroundColor = useThemeColor({}, 'surface');
  const textColor = useThemeColor({}, 'text');
  const labelColor = useThemeColor({ light: '#1F2937', dark: '#F9FAFB' }, 'text');
  const placeholderColor = useThemeColor({ light: '#999', dark: '#64748B' }, 'text');
  const borderColor = useThemeColor({}, 'border');
  const errorColor = '#f44336';

  return (
    <View style={styles.inputGroup}>
      {/* Label */}
      <Text style={[styles.inputLabel, { color: labelColor }]}>
        {label}{required && ' *'}
      </Text>
      
      <View style={styles.pickerContainer}>
        <View style={[styles.pickerWrapper, { backgroundColor, borderColor }, error && { borderColor: errorColor }]}>
          {icon && (
            <Ionicons
              name={icon as any}
              size={20}
              color={placeholderColor}
              style={styles.inputIcon}
            />
          )}
          <TouchableOpacity style={styles.pickerButton} onPress={onPress}>
            <Text
              style={[
                value ? [styles.pickerText, { color: textColor }] : [styles.pickerPlaceholder, { color: placeholderColor }],
              ]}
            >
              {displayText}
            </Text>
          </TouchableOpacity>
          <Ionicons
            name="chevron-down"
            size={20}
            color={placeholderColor}
            style={styles.pickerIcon}
          />
        </View>
      </View>
      {error && <Text style={[styles.errorText, { color: errorColor }]}>{error}</Text>}
    </View>
  );
};

interface FormDatePickerProps {
  label: string;
  value?: string;
  placeholder?: string;
  onPress: () => void;
  error?: string;
  required?: boolean;
  icon?: string;
}

export const FormDatePicker: React.FC<FormDatePickerProps> = ({
  label,
  value,
  placeholder,
  onPress,
  error,
  required = false,
  icon = 'calendar',
}) => {
  const displayText = value || placeholder || '24 Maret 2007';
  const backgroundColor = useThemeColor({}, 'surface');
  const textColor = useThemeColor({}, 'text');
  const labelColor = useThemeColor({ light: '#1F2937', dark: '#F9FAFB' }, 'text');
  const placeholderColor = useThemeColor({ light: '#999', dark: '#64748B' }, 'text');
  const borderColor = useThemeColor({}, 'border');
  const errorColor = '#f44336';

  return (
    <View style={styles.inputGroup}>
      {/* Label */}
      <Text style={[styles.inputLabel, { color: labelColor }]}>
        {label}{required && ' *'}
      </Text>
      
      <View style={styles.dateContainer}>
        <View style={[styles.dateWrapper, { backgroundColor, borderColor }, error && { borderColor: errorColor }]}>
          <Ionicons
            name={icon as any}
            size={20}
            color={placeholderColor}
            style={styles.dateIcon}
          />
          <TouchableOpacity style={styles.dateButton} onPress={onPress}>
            <Text
              style={[
                value ? [styles.dateText, { color: textColor }] : [styles.datePlaceholder, { color: placeholderColor }],
              ]}
            >
              {displayText}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
      {error && <Text style={[styles.errorText, { color: errorColor }]}>{error}</Text>}
    </View>
  );
};

interface FormRolePickerProps {
  label: string;
  options: { label: string; value: string }[];
  value: string;
  onSelect: (value: string) => void;
  error?: string;
  required?: boolean;
  icon?: string;
}

export const FormRolePicker: React.FC<FormRolePickerProps> = ({
  label,
  options,
  value,
  onSelect,
  error,
  required = false,
  icon,
}) => {
  const backgroundColor = useThemeColor({}, 'surface');
  const textColor = useThemeColor({}, 'text');
  const textSubduedColor = useThemeColor({ light: '#64748B', dark: '#94A3B8' }, 'textSecondary' as any);
  const borderColor = useThemeColor({}, 'border');
  const primaryColor = useThemeColor({ light: '#2196F3', dark: '#3B82F6' }, 'tint');
  const errorColor = useThemeColor({ light: '#EF4444', dark: '#F87171' }, 'danger');
  return (
    <View style={styles.inputGroup}>
      <View style={styles.roleContainer}>
        {icon && (
          <View style={styles.inputIcon}>
            <Ionicons name={icon as any} size={24} color={textSubduedColor} />
          </View>
        )}
        <View style={[styles.roleWrapper, { backgroundColor, borderColor }, error && { borderColor: errorColor }]}>
          <Text style={[styles.inputLabel, { color: textColor }, error && { color: errorColor }]}>
            {label}{required && ' *'}
          </Text>
          <View style={styles.roleOptions}>
            {options.map((option) => (
              <TouchableOpacity
                key={option.value}
                style={[
                  styles.roleOption,
                  { backgroundColor, borderColor },
                  value === option.value && { backgroundColor: primaryColor, borderColor: primaryColor },
                ]}
                onPress={() => onSelect(option.value)}
              >
                <Text
                  style={[
                    styles.roleText,
                    { color: textSubduedColor },
                    value === option.value && styles.roleTextSelected,
                  ]}
                >
                  {option.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </View>
      {error && <Text style={[styles.errorText, { color: errorColor }]}>{error}</Text>}
    </View>
  );
};

interface FormBarangPickerProps {
  label: string;
  value?: string;
  onValueChange: (value: string) => void;
  items: any[];
  error?: string;
  required?: boolean;
  disabled?: boolean;
}

export const FormBarangPicker: React.FC<FormBarangPickerProps> = ({
  label,
  value,
  onValueChange,
  items,
  error,
  required = false,
  disabled = false,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const selectedItem = items.find(item => item.id.toString() === value);
  const backgroundColor = useThemeColor({}, 'surface');
  const textColor = useThemeColor({}, 'text');
  const labelColor = useThemeColor({ light: '#1F2937', dark: '#F9FAFB' }, 'text');
  const placeholderColor = useThemeColor({ light: '#999', dark: '#64748B' }, 'text');
  const borderColor = useThemeColor({}, 'border');
  const highlightColor = useThemeColor({}, 'surfaceSubdued');
  const errorColor = '#f44336';

  return (
    <View style={styles.inputGroup}>
      {/* Label */}
      <Text style={[styles.inputLabel, { color: labelColor }]}>
        {label}{required && ' *'}
      </Text>
      
      <TouchableOpacity
        style={[styles.pickerWrapper, { backgroundColor, borderColor }, error && { borderColor: errorColor }]}
        onPress={() => !disabled && setIsOpen(!isOpen)}
        disabled={disabled}
      >
        <Ionicons name="cube" size={20} color={placeholderColor} style={styles.inputIcon} />
        <View style={styles.pickerButton}>
          <Text style={selectedItem ? [styles.pickerText, { color: textColor }] : [styles.pickerPlaceholder, { color: placeholderColor }]}>
            {selectedItem ? selectedItem.nama : 'Pilih Barang'}
          </Text>
        </View>
        <Ionicons name="chevron-down" size={20} color={placeholderColor} style={styles.pickerIcon} />
      </TouchableOpacity>

      {isOpen && (
        <View style={[styles.dropdownList, { backgroundColor, borderColor }]}>
          {items.map((item) => (
            <TouchableOpacity
              key={item.id}
              style={[styles.dropdownItem, { borderBottomColor: highlightColor }]}
              onPress={() => {
                onValueChange(item.id.toString());
                setIsOpen(false);
              }}
            >
              <Text style={[styles.dropdownItemText, { color: textColor }]}>{item.nama}</Text>
              <Text style={[styles.dropdownItemPrice, { color: placeholderColor }]}>Rp {item.harga?.toLocaleString('id-ID')}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      {error && <Text style={[styles.errorText, { color: errorColor }]}>{error}</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  inputGroup: {
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 6,
  },
  inputContainer: {
    position: 'relative',
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 8,
    minHeight: 50,
  },
  inputWrapperFocused: {
    borderWidth: 1,
  },
  inputIcon: {
    marginLeft: 12,
    marginRight: 8,
  },
  input: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 8,
    fontSize: 16,
  },
  passwordContainer: {
    position: 'relative',
  },
  passwordWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 8,
    minHeight: 50,
  },
  passwordInput: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 8,
    fontSize: 16,
  },
  eyeButton: {
    padding: 12,
  },
  textArea: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 8,
    fontSize: 16,
    minHeight: 80,
    textAlignVertical: 'top',
  },
  pickerContainer: {
    position: 'relative',
  },
  pickerWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 8,
    minHeight: 50,
  },
  pickerButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 8,
  },
  pickerText: {
    fontSize: 16,
  },
  pickerPlaceholder: {
    fontSize: 16,
  },
  pickerIcon: {
    marginRight: 12,
  },
  dateContainer: {
    position: 'relative',
  },
  dateWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 8,
    minHeight: 50,
    paddingHorizontal: 12,
  },
  dateIcon: {
    marginRight: 8,
  },
  dateButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 8,
  },
  dateText: {
    fontSize: 16,
  },
  datePlaceholder: {
    fontSize: 16,
  },
  roleContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  roleWrapper: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  roleOptions: {
    flexDirection: 'row',
    gap: 8,
  },
  roleOption: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  roleOptionSelected: {
  },
  roleText: {
    fontSize: 14,
  },
  roleTextSelected: {
    color: 'white',
    fontWeight: '600',
  },
  errorText: {
    fontSize: 12,
    marginTop: 4,
    marginLeft: 4,
  },
  dropdownList: {
    marginTop: 4,
    borderRadius: 8,
    borderWidth: 1,
    maxHeight: 200,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  dropdownItem: {
    padding: 12,
    borderBottomWidth: 1,
  },
  dropdownItemText: {
    fontSize: 14,
    fontWeight: '500',
  },
  dropdownItemPrice: {
    fontSize: 12,
    marginTop: 2,
  },
});