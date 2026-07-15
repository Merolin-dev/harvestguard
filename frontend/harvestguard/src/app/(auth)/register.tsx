import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Dimensions, KeyboardAvoidingView, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../../context/AuthContext';
import { CustomButton } from '../../components/CustomButton';
import { CustomTextField } from '../../components/CustomTextField';
import { PopupMessage } from '../../components/PopupMessage';
import { AppColors } from '../../constants/Colors';
import { AppStrings } from '../../constants/Config';
import { Ionicons } from '@expo/vector-icons';

export default function RegisterScreen() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [address, setAddress] = useState('');
  const [district, setDistrict] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  
  const { register, isLoading } = useAuth();
  const router = useRouter();

  const validate = () => {
    const newErrors: Record<string, string> = {};
    
    if (!name.trim()) newErrors.name = AppStrings.requiredField;
    
    if (!email.trim()) {
      newErrors.email = AppStrings.requiredField;
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = AppStrings.invalidEmail;
    }
    
    if (!mobile.trim()) {
      newErrors.mobile = AppStrings.requiredField;
    } else if (!/^\d{10}$/.test(mobile)) {
      newErrors.mobile = AppStrings.invalidMobile;
    }
    
    if (!password) {
      newErrors.password = AppStrings.requiredField;
    } else if (password.length < 6) {
      newErrors.password = AppStrings.shortPassword;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleRegister = async () => {
    if (validate()) {
      const success = await register({
        name: name.trim(),
        email: email.trim(),
        mobile: mobile.trim(),
        password,
        address: address.trim(),
        district: district.trim(),
      });
      if (success) {
        PopupMessage.showSuccess('Your farmer profile has been registered.', 'Registration Successful');
        // Navigation listener in layout.tsx redirects automatically
      }
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <ScrollView contentContainerStyle={styles.scrollContainer} keyboardShouldPersistTaps="handled">
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn} activeOpacity={0.7}>
            <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{AppStrings.register} as Farmer</Text>
          <View style={{ width: 24 }} /> {/* Spacer */}
        </View>

        <View style={styles.card}>
          <CustomTextField
            placeholder={AppStrings.nameHint}
            value={name}
            onChangeText={(text) => {
              setName(text);
              if (errors.name) setErrors({ ...errors, name: '' });
            }}
            prefixIcon="person-outline"
            error={errors.name}
          />

          <CustomTextField
            placeholder={AppStrings.emailHint}
            value={email}
            onChangeText={(text) => {
              setEmail(text);
              if (errors.email) setErrors({ ...errors, email: '' });
            }}
            keyboardType="email-address"
            prefixIcon="mail-outline"
            error={errors.email}
          />

          <CustomTextField
            placeholder={AppStrings.mobileHint}
            value={mobile}
            onChangeText={(text) => {
              setMobile(text);
              if (errors.mobile) setErrors({ ...errors, mobile: '' });
            }}
            keyboardType="phone-pad"
            prefixIcon="call-outline"
            error={errors.mobile}
          />

          <CustomTextField
            placeholder={AppStrings.passwordHint}
            value={password}
            onChangeText={(text) => {
              setPassword(text);
              if (errors.password) setErrors({ ...errors, password: '' });
            }}
            isPassword={true}
            prefixIcon="lock-closed-outline"
            error={errors.password}
          />

          <CustomTextField
            placeholder="Address (Optional)"
            value={address}
            onChangeText={setAddress}
            prefixIcon="home-outline"
          />

          <CustomTextField
            placeholder="District (e.g. Coimbatore, Salem)"
            value={district}
            onChangeText={setDistrict}
            prefixIcon="location-outline"
          />

          <CustomButton
            text={AppStrings.register}
            isLoading={isLoading}
            onPressed={handleRegister}
            style={styles.registerBtn}
          />
        </View>

        <View style={styles.loginContainer}>
          <Text style={styles.haveAccountText}>{AppStrings.haveAccount}</Text>
          <TouchableOpacity onPress={() => router.back()} activeOpacity={0.7}>
            <Text style={styles.loginText}>Login</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F1F8E9',
  },
  scrollContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingBottom: 24,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: Platform.OS === 'ios' ? 44 : 24,
    paddingBottom: 24,
    paddingHorizontal: 20,
    backgroundColor: AppColors.primary,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  backBtn: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 24,
    marginHorizontal: 20,
    marginTop: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.05,
    shadowRadius: 20,
    elevation: 4,
  },
  registerBtn: {
    marginTop: 12,
  },
  loginContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 24,
  },
  haveAccountText: {
    fontSize: 14,
    color: AppColors.textSecondary,
    fontWeight: '500',
  },
  loginText: {
    fontSize: 14,
    color: AppColors.primary,
    fontWeight: '700',
    marginLeft: 4,
  },
});
