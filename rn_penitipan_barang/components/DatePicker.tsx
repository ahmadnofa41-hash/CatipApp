import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, Modal, StyleSheet, Platform, ScrollView, Animated, Dimensions, TouchableWithoutFeedback, PanResponder } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../contexts/ThemeContext';
import { useThemeColor } from '../hooks/use-theme-color';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

interface DatePickerProps {
  value: string;
  onDateChange: (date: string) => void;
  placeholder?: string;
  disabled?: boolean;
  title?: string;
}

export default function DatePicker({ value, onDateChange, placeholder = "01 Januari 2026", disabled = false, title = "Pilih Tanggal" }: DatePickerProps) {
  const [showPicker, setShowPicker] = useState(false);
  const [selectedDate, setSelectedDate] = useState(value && value.trim() !== '' ? new Date(value) : new Date());
  const [currentMonth, setCurrentMonth] = useState(value && value.trim() !== '' ? new Date(value).getMonth() : new Date().getMonth());
  const [currentYear, setCurrentYear] = useState(value && value.trim() !== '' ? new Date(value).getFullYear() : new Date().getFullYear());
  const [viewMode, setViewMode] = useState<'date' | 'month'>('date');
  const pickerTranslateY = useRef(new Animated.Value(SCREEN_HEIGHT)).current;

  const { isDark } = useTheme();
  const backgroundColor = useThemeColor({}, 'surface');
  const textColor = useThemeColor({}, 'text');
  const textSubduedColor = useThemeColor({ light: '#666', dark: '#94A3B8' }, 'text');
  const borderColor = useThemeColor({}, 'border');
  const primaryColor = useThemeColor({ light: '#2196F3', dark: '#3B82F6' }, 'tint');
  const surfaceSubduedColor = useThemeColor({ light: '#F8F9FA', dark: '#1E293B' }, 'surfaceSubdued');
  const overlayColor = 'rgba(0,0,0,0.5)';
  const handleColor = useThemeColor({ light: '#E2E8F0', dark: '#475569' }, 'border');
  const todayBg = useThemeColor({ light: '#F0F8FF', dark: '#1E3A8A20' }, 'surface');

  useEffect(() => {
    if (value && value.trim() !== '') {
      const date = new Date(value);
      setSelectedDate(date);
      setCurrentMonth(date.getMonth());
      setCurrentYear(date.getFullYear());
    }
  }, [value]);

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    });
  };

  const formatDateForInput = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const openPicker = () => {
    setShowPicker(true);
    Animated.spring(pickerTranslateY, {
      toValue: 0,
      useNativeDriver: true,
      tension: 65,
      friction: 11
    }).start();
  };

  const closePicker = () => {
    Animated.timing(pickerTranslateY, {
      toValue: SCREEN_HEIGHT,
      duration: 250,
      useNativeDriver: true
    }).start(() => {
      setShowPicker(false);
    });
  };

  const selectDate = (day: number) => {
    const newDate = new Date(currentYear, currentMonth, day);
    setSelectedDate(newDate);
    const formattedDate = formatDateForInput(newDate);
    onDateChange(formattedDate);
    closePicker();
  };

  const getMonthName = (monthIndex: number) => {
    const months = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
    return months[monthIndex];
  };

  const selectMonth = (monthIndex: number) => {
    setCurrentMonth(monthIndex);
    setViewMode('date');
  };

  const changeYear = (direction: 'prev' | 'next') => {
    setCurrentYear(prev => direction === 'prev' ? prev - 1 : prev + 1);
  };

  const getDaysInMonth = (month: number, year: number) => {
    return new Date(year, month + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (month: number, year: number) => {
    return new Date(year, month, 1).getDay();
  };

  const renderCalendar = () => {
    const daysInMonth = getDaysInMonth(currentMonth, currentYear);
    const firstDay = getFirstDayOfMonth(currentMonth, currentYear);
    const days = [];
    const today = new Date();
    
    // Empty cells for days before the first day of the month
    for (let i = 0; i < firstDay; i++) {
      days.push(<View key={`empty-${i}`} style={styles.emptyDay} />);
    }
    
    // Days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      const isSelected = selectedDate.getDate() === day && selectedDate.getMonth() === currentMonth && selectedDate.getFullYear() === currentYear;
      const isToday = today.getDate() === day && today.getMonth() === currentMonth && today.getFullYear() === currentYear;
      
      days.push(
        <TouchableOpacity
          key={day}
          style={[styles.dayButton, isSelected && [styles.selectedDay, { backgroundColor: primaryColor }], isToday && !isSelected && [styles.todayDay, { backgroundColor: todayBg }]]}
          onPress={() => selectDate(day)}
        >
          <Text style={[styles.dayText, { color: textColor }, isSelected && styles.selectedDayText, isToday && !isSelected && [styles.todayDayText, { color: primaryColor }]]}>
            {day}
          </Text>
        </TouchableOpacity>
      );
    }
    
    return days;
  };

  const getMonths = () => {
    return ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  };

  const getYears = () => {
    const currentYear = new Date().getFullYear();
    const years = [];
    for (let i = currentYear - 50; i <= currentYear + 10; i++) {
      years.push(i);
    }
    return years;
  };

  const pickerPanResponder = PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: (_, gestureState) => gestureState.dy > 5,
    onPanResponderMove: (_, gestureState) => {
      if (gestureState.dy > 0) {
        pickerTranslateY.setValue(gestureState.dy);
      }
    },
    onPanResponderRelease: (_, gestureState) => {
      if (gestureState.dy > 100) {
        closePicker();
      } else {
        Animated.spring(pickerTranslateY, {
          toValue: 0,
          useNativeDriver: true
        }).start();
      }
    }
  });

  return (
    <>
      <TouchableOpacity
        style={[styles.dateButton, disabled && styles.dateButtonDisabled]}
        onPress={() => !disabled && openPicker()}
        disabled={disabled}
      >
        <Text style={[styles.dateText, { color: textColor }, (!value || value.trim() === '') && [styles.placeholderText, { color: textSubduedColor }]]}>
          {(value && value.trim() !== '') ? formatDate(new Date(value)) : placeholder}
        </Text>
        {!disabled && <Ionicons name="chevron-down" size={16} color={textSubduedColor} />}
      </TouchableOpacity>

      <Modal
        visible={showPicker}
        transparent
        animationType="none"
        statusBarTranslucent={true}
        onRequestClose={closePicker}
      >
        <View style={[styles.modalOverlay, { backgroundColor: overlayColor }]}>
          <TouchableOpacity style={styles.modalBackdrop} activeOpacity={1} onPress={closePicker} />
          <Animated.View style={[styles.pickerBottomSheet, { backgroundColor, transform: [{ translateY: pickerTranslateY }] }]}>
            <View {...pickerPanResponder.panHandlers} style={styles.handleContainer}>
              <View style={[styles.handleBar, { backgroundColor: handleColor }]} />
            </View>
            
            <View style={styles.pickerSheetContent}>
              <Text style={[styles.pickerTitle, { color: textSubduedColor, borderBottomColor: borderColor }]}>{title}</Text>
              
              <View style={styles.header}>
                {viewMode === 'date' ? (
                  <>
                    <TouchableOpacity 
                      style={[styles.monthYearButton, { backgroundColor: surfaceSubduedColor }]}
                      onPress={() => setViewMode('month')}
                    >
                      <Text style={[styles.monthYearText, { color: textColor }]}>
                        {getMonthName(currentMonth)}
                      </Text>
                      <Ionicons name="chevron-down" size={16} color={textColor} />
                    </TouchableOpacity>
                    <Text style={[styles.yearDisplay, { color: textColor }]}>{currentYear}</Text>
                  </>
                ) : (
                  <>
                    <TouchableOpacity 
                      style={[styles.monthYearButton, { backgroundColor: surfaceSubduedColor }]}
                      onPress={() => setViewMode('date')}
                    >
                      <Text style={[styles.monthYearText, { color: textColor }]}>
                        {selectedDate.getDate()}
                      </Text>
                      <Ionicons name="chevron-up" size={16} color={textColor} />
                    </TouchableOpacity>
                    <View style={styles.yearControlsContainer}>
                      <TouchableOpacity onPress={() => changeYear('prev')}>
                        <Ionicons name="chevron-back" size={20} color={textColor} />
                      </TouchableOpacity>
                      <Text style={[styles.yearDisplay, { color: textColor }]}>{currentYear}</Text>
                      <TouchableOpacity onPress={() => changeYear('next')}>
                        <Ionicons name="chevron-forward" size={20} color={textColor} />
                      </TouchableOpacity>
                    </View>
                  </>
                )}
              </View>
              
              {viewMode === 'date' ? (
                <>
                  <View style={styles.weekDays}>
                    {['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'].map((day) => (
                      <Text key={day} style={[styles.weekDayText, { color: textSubduedColor }]}>{day}</Text>
                    ))}
                  </View>
                  
                  <View style={styles.calendar}>
                    {renderCalendar()}
                  </View>
                </>
              ) : (
                <View style={styles.monthGrid}>
                  {getMonths().map((month, index) => (
                    <TouchableOpacity
                      key={index}
                      style={[styles.monthGridItem, { backgroundColor: surfaceSubduedColor }, currentMonth === index && [styles.selectedMonthGridItem, { backgroundColor: primaryColor }]]}
                      onPress={() => selectMonth(index)}
                    >
                      <Text style={[styles.monthGridText, { color: textColor }, currentMonth === index && styles.selectedMonthGridText]}>
                        {month}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}
            </View>
          </Animated.View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  dateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 8,
    backgroundColor: 'transparent',
    flex: 1,
    minHeight: 50,
  },
  dateButtonDisabled: {
    opacity: 0.6,
  },
  dateText: {
    fontSize: 16,
    flex: 1,
  },
  placeholderText: {
    color: '#999',
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.5)'
  },
  modalBackdrop: {
    flex: 1
  },
  pickerBottomSheet: {
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    paddingBottom: Platform.OS === 'ios' ? 34 : 20,
    maxHeight: SCREEN_HEIGHT * 0.8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 20
  },
  handleContainer: {
    paddingVertical: 12,
    alignItems: 'center'
  },
  handleBar: {
    width: 45,
    height: 5,
    borderRadius: 10
  },
  pickerSheetContent: {
    paddingHorizontal: 20
  },
  pickerTitle: {
    fontSize: 13,
    textAlign: 'center',
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 20,
    paddingVertical: 20,
    borderBottomWidth: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
    paddingHorizontal: 4
  },
  monthYearButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    gap: 8
  },
  monthYearText: {
    fontSize: 16,
    fontWeight: '600'
  },
  yearDisplay: {
    fontSize: 18,
    fontWeight: '700',
    textAlign: 'center'
  },
  yearControlsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16
  },
  monthGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 8
  },
  monthGridItem: {
    width: '30%',
    paddingVertical: 16,
    alignItems: 'center',
    borderRadius: 8
  },
  selectedMonthGridItem: {},
  monthGridText: {
    fontSize: 14,
    fontWeight: '500'
  },
  selectedMonthGridText: {
    color: '#fff',
    fontWeight: '600'
  },
  weekDays: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 10,
    paddingVertical: 10
  },
  weekDayText: {
    fontSize: 12,
    fontWeight: '500',
    width: 40,
    textAlign: 'center'
  },
  calendar: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-start'
  },
  emptyDay: {
    width: '14.28%',
    height: 40,
  },
  dayButton: {
    width: '14.28%',
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 8,
    marginBottom: 4
  },
  selectedDay: {},
  todayDay: {},
  dayText: {
    fontSize: 16,
    fontWeight: '500'
  },
  selectedDayText: {
    color: '#fff',
    fontWeight: '700'
  },
  todayDayText: {
    fontWeight: '600'
  }
});