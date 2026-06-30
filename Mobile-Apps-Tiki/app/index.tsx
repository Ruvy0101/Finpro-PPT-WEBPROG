import axios from 'axios';
import { useRouter } from 'expo-router';
import * as SecureStore from 'expo-secure-store';
import React, { useState } from 'react';
import {
  Alert,
  Dimensions,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

const BASE_URL = 'http://192.168.100.44:8080';
const { height, width } = Dimensions.get('window');

// ─── DESIGN TOKENS (Lebih Modern & Berwarna) ─────────────────────────────
const C = {
  tikiBlue: '#0055A5',
  tikiBlueLight: '#EAF4FF',
  accentOrange: '#F97316',
  bgBase: '#F4F7FB',
  card: '#FFFFFF',
  textDark: '#1E293B',
  textMuted: '#64748B',
  border: '#E2E8F0',
};

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const router = useRouter();

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Email dan Password tidak boleh kosong!');
      return;
    }

    try {
      const response = await axios.post(`${BASE_URL}/api/courier/login`, {
        email: email,
        password: password,
      });

      const token = response.data.token;
      await SecureStore.setItemAsync('userToken', token);
      router.replace('/dashboard');
    } catch (error: any) {
      const errorMsg = error.response?.data?.error || 'Gagal terhubung ke server';
      Alert.alert('Login Gagal', errorMsg);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <StatusBar barStyle="dark-content" backgroundColor={C.bgBase} />
      
      {/* ── BACKGROUND DECORATION (Agar tidak kosong) ── */}
      <View style={styles.bgCircleTop} />
      <View style={styles.bgCircleBottom} />

      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        
        {/* ── HERO HEADER ── */}
        <View style={styles.heroSection}>
          <View style={styles.logoMark}>
            <Text style={{ fontSize: 40 }}>📦</Text>
          </View>
          <Text style={styles.brandName}>TIKI<Text style={{ color: C.accentOrange }}>.</Text></Text>
          <View style={styles.badgeLabel}>
            <Text style={styles.brandLabel}>PORTAL KURIR</Text>
          </View>
        </View>

        {/* ── LOGIN FORM CARD ── */}
        <View style={styles.card}>
          <View style={styles.greetingBox}>
            <Text style={styles.welcomeTitle}>Halo, Semangat Pagi! 🚀</Text>
            <Text style={styles.welcomeSub}>Silakan masuk untuk melihat daftar rute dan paket Anda hari ini.</Text>
          </View>

          <View style={styles.fieldWrapper}>
            <Text style={styles.fieldLabel}>Alamat Email</Text>
            <View style={styles.inputRow}>
              <Text style={styles.inputIcon}>📧</Text>
              <TextInput
                style={styles.input}
                placeholder="kurir@tiki.id"
                placeholderTextColor={C.textMuted}
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>
          </View>

          <View style={styles.fieldWrapper}>
            <Text style={styles.fieldLabel}>Kata Sandi</Text>
            <View style={styles.inputRow}>
              <Text style={styles.inputIcon}>🔒</Text>
              <TextInput
                style={styles.input}
                placeholder="Masukkan password"
                placeholderTextColor={C.textMuted}
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                onSubmitEditing={handleLogin}
              />
            </View>
          </View>

          <TouchableOpacity style={styles.loginButton} onPress={handleLogin} activeOpacity={0.85}>
            <Text style={styles.loginButtonText}>MASUK SEKARANG</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.footer}>TIKI Courier System v2.0 • 2026</Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: C.bgBase },
  bgCircleTop: { position: 'absolute', width: width * 1.2, height: width * 1.2, borderRadius: width, backgroundColor: C.tikiBlueLight, top: -width * 0.5, left: -width * 0.1, opacity: 0.5 },
  bgCircleBottom: { position: 'absolute', width: width * 0.8, height: width * 0.8, borderRadius: width, backgroundColor: '#FFF3E0', bottom: -width * 0.3, right: -width * 0.2, opacity: 0.6 },
  scrollContent: { flexGrow: 1, paddingHorizontal: 24, paddingBottom: 40, justifyContent: 'center' },
  heroSection: { alignItems: 'center', marginBottom: 24, paddingTop: 40 },
  logoMark: { width: 80, height: 80, borderRadius: 24, backgroundColor: C.card, alignItems: 'center', justifyContent: 'center', marginBottom: 16, shadowColor: C.tikiBlue, shadowOpacity: 0.1, shadowOffset: { width: 0, height: 4 }, shadowRadius: 10, elevation: 5 },
  brandName: { fontSize: 36, fontWeight: '900', color: C.tikiBlue, letterSpacing: 2 },
  badgeLabel: { backgroundColor: C.tikiBlue, paddingHorizontal: 12, paddingVertical: 4, borderRadius: 12, marginTop: 8 },
  brandLabel: { fontSize: 10, fontWeight: '800', color: '#FFF', letterSpacing: 1.5 },
  card: { backgroundColor: C.card, borderRadius: 24, padding: 24, marginBottom: 24, shadowColor: C.textMuted, shadowOpacity: 0.08, shadowOffset: { width: 0, height: 8 }, shadowRadius: 24, elevation: 8 },
  greetingBox: { marginBottom: 24, paddingBottom: 16, borderBottomWidth: 1, borderBottomColor: C.border },
  welcomeTitle: { fontSize: 20, fontWeight: '800', color: C.textDark, marginBottom: 8 },
  welcomeSub: { fontSize: 13, color: C.textMuted, lineHeight: 20 },
  fieldWrapper: { marginBottom: 20 },
  fieldLabel: { fontSize: 13, fontWeight: '700', color: C.textDark, marginBottom: 8 },
  inputRow: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: C.border, borderRadius: 16, backgroundColor: '#F8FAFC', height: 56, paddingHorizontal: 16 },
  inputIcon: { fontSize: 18, marginRight: 12 },
  input: { flex: 1, fontSize: 15, color: C.textDark, height: '100%' },
  loginButton: { backgroundColor: C.tikiBlue, height: 56, borderRadius: 16, alignItems: 'center', justifyContent: 'center', marginTop: 8, shadowColor: C.tikiBlue, shadowOpacity: 0.3, shadowOffset: { width: 0, height: 4 }, shadowRadius: 12, elevation: 6 },
  loginButtonText: { color: '#FFFFFF', fontSize: 15, fontWeight: '800', letterSpacing: 1 },
  footer: { textAlign: 'center', fontSize: 12, color: C.textMuted, fontWeight: '500' },
});