import React, { useState } from 'react';
import { View, Text, ImageBackground, TextInput, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import axios from 'axios';
import { ApiConfig, AppStrings } from '../../constants/Config';
import AsyncStorage from '@react-native-async-storage/async-storage';

const LoginScreen = () => {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'farmer' | 'manager'>('farmer');

  const handleLogin = async () => {
    try {
      const response = await axios.post(`${ApiConfig.baseUrl}${ApiConfig.login}`, {
        email,
        password,
        role,
      });
      const { token, refreshToken, user } = response.data;
      await AsyncStorage.setItem('accessToken', token);
      await AsyncStorage.setItem('refreshToken', refreshToken);
      await AsyncStorage.setItem('userRole', role);
      // navigate to appropriate home based on role
      if (role === 'farmer') {
        router.replace('/(farmer)/home');
      } else {
        router.replace('/(manager)/dashboard');
      }
    } catch (err) {
      Alert.alert('Error', AppStrings.genericError);
    }
  };

  return (
    <ImageBackground source={require('../../assets/login_background.png')} style={styles.background}>
      <View style={styles.container}>
        <Text style={styles.title}>{AppStrings.welcome}</Text>
        <TextInput
          placeholder={AppStrings.emailHint}
          placeholderTextColor="#ccc"
          style={styles.input}
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
        />
        <TextInput
          placeholder={AppStrings.passwordHint}
          placeholderTextColor="#ccc"
          style={styles.input}
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />
        <View style={styles.roleContainer}>
          <TouchableOpacity
            style={[styles.roleButton, role === 'farmer' && styles.roleSelected]}
            onPress={() => setRole('farmer')}
          >
            <Text style={styles.roleText}>{AppStrings.farmerLogin}</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.roleButton, role === 'manager' && styles.roleSelected]}
            onPress={() => setRole('manager')}
          >
            <Text style={styles.roleText}>{AppStrings.managerLogin}</Text>
          </TouchableOpacity>
        </View>
        <TouchableOpacity style={styles.loginButton} onPress={handleLogin}>
          <Text style={styles.loginText}>{AppStrings.loginTitle}</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => router.push('/register')}>
          <Text style={styles.link}>{AppStrings.register}</Text>
        </TouchableOpacity>
      </View>
    </ImageBackground>
  );
};

const styles = StyleSheet.create({
  background: { flex: 1, resizeMode: 'cover' },
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.4)', padding: 20 },
  title: { fontSize: 24, color: '#fff', marginBottom: 20, fontFamily: 'Inter-Bold' },
  input: { width: '100%', backgroundColor: '#fff', borderRadius: 8, padding: 12, marginVertical: 8 },
  roleContainer: { flexDirection: 'row', marginVertical: 12 },
  roleButton: { flex: 1, padding: 10, marginHorizontal: 5, backgroundColor: '#e0f2e9', borderRadius: 8, alignItems: 'center' },
  roleSelected: { backgroundColor: '#4caf50' },
  roleText: { color: '#000' },
  loginButton: { backgroundColor: '#4caf50', padding: 12, borderRadius: 8, width: '100%', alignItems: 'center', marginTop: 12 },
  loginText: { color: '#fff', fontWeight: 'bold' },
  link: { color: '#fff', marginTop: 10, textDecorationLine: 'underline' },
});

export default LoginScreen;
