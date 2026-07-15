import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator, StyleProp, ViewStyle, TextStyle } from 'react-native';
import { AppColors } from '../constants/Colors';

interface CustomButtonProps {
  text?: string;
  title?: string;
  onPressed?: (() => void) | null;
  onPress?: (() => void) | null;
  isLoading?: boolean;
  loading?: boolean;
  isOutlined?: boolean;
  variant?: 'primary' | 'outline' | 'outlined' | 'danger' | string;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
}

export const CustomButton: React.FC<CustomButtonProps> = ({
  text,
  title,
  onPressed,
  onPress,
  isLoading = false,
  loading = false,
  isOutlined = false,
  variant,
  style,
  textStyle,
}) => {
  const buttonText = title || text || '';
  const handlePress = onPress || onPressed;
  const isButtonLoading = loading || isLoading;
  const isButtonOutlined = isOutlined || variant === 'outline' || variant === 'outlined';
  const isDanger = variant === 'danger';
  const isDisabled = handlePress === null || isButtonLoading;

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={isDisabled ? undefined : handlePress}
      style={[
        styles.button,
        isButtonOutlined ? styles.outlinedButton : styles.primaryButton,
        isDanger && styles.dangerButton,
        isDisabled && styles.disabledButton,
        style,
      ]}
      disabled={isDisabled}
    >
      {isButtonLoading ? (
        <ActivityIndicator color={isButtonOutlined ? AppColors.primary : '#FFFFFF'} size="small" />
      ) : (
        <Text
          style={[
            styles.text,
            isButtonOutlined ? styles.outlinedText : styles.primaryText,
            isDanger && styles.dangerText,
            isDisabled && styles.disabledText,
            textStyle,
          ]}
        >
          {buttonText}
        </Text>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    height: 52,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
    paddingHorizontal: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  primaryButton: {
    backgroundColor: AppColors.primary,
  },
  dangerButton: {
    backgroundColor: '#D32F2F',
  },
  outlinedButton: {
    backgroundColor: 'transparent',
    borderWidth: 1.5,
    borderColor: AppColors.primary,
    elevation: 0,
    shadowOpacity: 0,
  },
  disabledButton: {
    backgroundColor: '#E0E0E0',
    borderColor: '#E0E0E0',
    elevation: 0,
    shadowOpacity: 0,
  },
  text: {
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  primaryText: {
    color: '#FFFFFF',
  },
  dangerText: {
    color: '#FFFFFF',
  },
  outlinedText: {
    color: AppColors.primary,
  },
  disabledText: {
    color: '#A0A0A0',
  },
});
