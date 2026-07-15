import React from 'react';
import { View, TextInput, Text, StyleSheet, KeyboardTypeOptions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppColors } from '../constants/Colors';

interface CustomTextFieldProps {
  placeholder: string;
  value: string;
  onChangeText: (text: string) => void;
  isPassword?: boolean;
  keyboardType?: KeyboardTypeOptions;
  prefixIcon?: keyof typeof Ionicons.glyphMap;
  suffixIcon?: React.ReactNode;
  error?: string | null;
  label?: string;
}

export const CustomTextField: React.FC<CustomTextFieldProps> = ({
  placeholder,
  value,
  onChangeText,
  isPassword = false,
  keyboardType = 'default',
  prefixIcon,
  suffixIcon,
  error,
  label,
}) => {
  return (
    <View style={styles.container}>
      {label && <Text style={styles.label}>{label}</Text>}
      <View style={[styles.inputWrapper, error ? styles.inputErrorBorder : null]}>
        {prefixIcon && (
          <Ionicons
            name={prefixIcon}
            size={20}
            color={error ? AppColors.error : AppColors.textSecondary}
            style={styles.icon}
          />
        )}
        <TextInput
          placeholder={placeholder}
          placeholderTextColor="#9E9E9E"
          value={value}
          onChangeText={onChangeText}
          secureTextEntry={isPassword}
          keyboardType={keyboardType}
          autoCapitalize="none"
          style={styles.input}
        />
        {suffixIcon && <View style={styles.suffix}>{suffixIcon}</View>}
      </View>
      {error ? <Text style={styles.errorText}>{error}</Text> : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
    width: '100%',
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: AppColors.textPrimary,
    marginBottom: 6,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 52,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    paddingHorizontal: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.02,
    shadowRadius: 4,
    elevation: 1,
  },
  inputErrorBorder: {
    borderColor: AppColors.error,
  },
  icon: {
    marginRight: 12,
  },
  input: {
    flex: 1,
    height: '100%',
    fontSize: 15,
    color: AppColors.textPrimary,
  },
  suffix: {
    marginLeft: 8,
  },
  errorText: {
    fontSize: 12,
    color: AppColors.error,
    marginTop: 4,
    marginLeft: 4,
  },
});
