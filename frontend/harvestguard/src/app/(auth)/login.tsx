import React, { useState } from 'react';
import { View, Text, StyleSheet, ImageBackground, TouchableOpacity, ScrollView, Dimensions, KeyboardAvoidingView, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../../context/AuthContext';
import { CustomButton } from '../../components/CustomButton';
import { CustomTextField } from '../../components/CustomTextField';
import { PopupMessage } from '../../components/PopupMessage';
import { AppColors } from '../../constants/Colors';
import { AppStrings } from '../../constants/Config';
import { Ionicons } from '@expo/vector-icons';

const { width } = Dimensions.get('window');

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const { login, isLoading } = useAuth();
  const router = useRouter();

  const validate = () => {
    const newErrors: { email?: string; password?: string } = {};
    if (!email) {
      newErrors.email = AppStrings.requiredField;
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = AppStrings.invalidEmail;
    }

    if (!password) {
      newErrors.password = AppStrings.requiredField;
    } else if (password.length < 6) {
      newErrors.password = AppStrings.shortPassword;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleLogin = async (role: string) => {
    if (validate()) {
      const success = await login(email.trim(), password, role);
      if (success) {
        PopupMessage.showSuccess(AppStrings.welcome, 'Welcome');
        // Redirection is handled by the _layout.tsx listener automatically!
      } else {
        // Error is set in AuthContext and can be retrieved or displayed
      }
    }
  };

  return (
<ImageBackground source={require('../../assets/login_background.png')} style={styles.background}>
  <KeyboardAvoidingView
    behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    style={styles.container}
  >
    <ScrollView contentContainerStyle={styles.scrollContainer} keyboardShouldPersistTaps="handled">
      {/* Top green illustration / background overlay */}
      <View style={styles.topIllustration}>
        <View style={styles.iconCircle}>
          <Ionicons name="leaf" size={48} color="#FFFFFF" />
        </View>
        <Text style={styles.title}>{AppStrings.appName}</Text>
        <Text style={styles.tagline}>{AppStrings.tagline}</Text>
      </View>

      {/* Card containing login inputs */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>{AppStrings.loginTitle}</Text>
        <View style={styles.divider} />

        <CustomTextField
          placeholder={AppStrings.emailHint}
          value={email}
          onChangeText={(text) => {
            setEmail(text);
            if (errors.email) setErrors({ ...errors, email: undefined });
          }}
          keyboardType="email-address"
          prefixIcon="mail-outline"
          error={errors.email}
        />

        <CustomTextField
          placeholder={AppStrings.passwordHint}
          value={password}
          onChangeText={(text) => {
            setPassword(text);
            if (errors.password) setErrors({ ...errors, password: undefined });
          }}
          isPassword={true}
          prefixIcon="lock-closed-outline"
          error={errors.password}
        />

        <TouchableOpacity style={styles.forgotBtn} activeOpacity={0.7}>
          <Text style={styles.forgotText}>{AppStrings.forgotPassword}</Text>
        </TouchableOpacity>

        <CustomButton
          text={AppStrings.farmerLogin}
          isLoading={isLoading}
          onPressed={() => handleLogin('farmer')}
          style={styles.loginBtn}
        />

        <CustomButton
          text={AppStrings.managerLogin}
          isOutlined={true}
          isLoading={isLoading}
          onPressed={() => handleLogin('manager')}
          style={styles.outlinedLoginBtn}
        />
      </View>

      {/* Register navigation link */}
      <View style={styles.registerContainer}>
        <Text style={styles.noAccountText}>{AppStrings.noAccount}</Text>
        <TouchableOpacity onPress={() => router.push('/(auth)/register')} activeOpacity={0.7}>
          <Text style={styles.registerText}>{AppStrings.register}</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  </KeyboardAvoidingView>
</ImageBackground>
  );

}

const styles = StyleSheet.create({
  background: {
    flex: 1,
  },
  container: {
    flex: 1,
    backgroundColor: '#F1F8E9',
  },
  scrollContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingBottom: 24,
  },
  topIllustration: {
    alignItems: 'center',
    paddingVertical: 40,
    backgroundColor: AppColors.primary,
    borderBottomLeftRadius: 36,
    borderBottomRightRadius: 36,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 5,
    marginBottom: 24,
  },
  iconCircle: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  tagline: {
    fontSize: 14,
    color: '#E8F5E9',
    fontWeight: '600',
    marginTop: 4,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 24,
    marginHorizontal: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.05,
    shadowRadius: 20,
    elevation: 4,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: AppColors.textPrimary,
    textAlign: 'center',
    marginBottom: 16,
  },
  divider: {
    height: 1,
    backgroundColor: '#F1F8E9',
    marginBottom: 20,
  },
  forgotBtn: {
    alignSelf: 'flex-end',
    marginBottom: 20,
  },
  forgotText: {
    color: AppColors.primary,
    fontSize: 13,
    fontWeight: '700',
  },
  loginBtn: {
    marginBottom: 12,
  },
  outlinedLoginBtn: {
    borderColor: AppColors.primary,
  },
  registerContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 24,
  },
  noAccountText: {
    fontSize: 14,
    color: AppColors.textSecondary,
    fontWeight: '500',
  },
  registerText: {
    fontSize: 14,
    color: AppColors.primary,
    fontWeight: '700',
    marginLeft: 4,
  },
});
