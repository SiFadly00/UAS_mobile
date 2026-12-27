import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { Link, router } from 'expo-router';
import { ApiError, api, type LoginResult } from '../../src/api';
import { guestEntered, signedIn } from '../../src/authSlice';
import { useAppDispatch } from '../../src/store';
import { BrandMark, ErrorNotice, FormField, Password, PrimaryButton, ScreenHeader, styles } from '../../src/ui';
import { saveToken } from '../../src/session';
import { COLORS } from '../../src/styles/tokens';

export default function LoginScreen() {
  const dispatch = useAppDispatch();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit() {
    setError(null);
    setLoading(true);
    try {
      const result = await api<LoginResult>('/api/auth/login', 'POST', { email: email.trim().toLowerCase(), password });
      await saveToken(result.token);
      dispatch(signedIn(result));
    } catch (cause) {
      setError(cause instanceof ApiError ? cause.message : 'Gagal menyimpan sesi. Coba lagi.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView style={styles.page} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={[styles.authContent, { justifyContent: 'flex-start', paddingTop: 18 }]} keyboardShouldPersistTaps="handled">
        <ScreenHeader title="Masuk" onBack={() => router.back()} />
        <View style={{ marginTop: 22, gap: 17 }}>
          <BrandMark />
          <View style={{ gap: 7 }}>
            <Text style={styles.eyebrow}>AKSES AKUN</Text>
            <Text style={styles.heading}>Selamat datang{'\n'}kembali.</Text>
            <Text style={styles.subtitle}>Masuk untuk melanjutkan ke buku resepmu.</Text>
          </View>
          <FormField label="Email" value={email} onChangeText={setEmail} placeholder="nama@contoh.com" keyboardType="email-address" autoCapitalize="none" autoComplete="email" />
          <View style={{ gap: 6 }}>
            <Text style={styles.label}>Kata sandi</Text>
            <Password value={password} onChangeText={setPassword} placeholder="Masukkan kata sandi" autoComplete="password" />
          </View>
          <ErrorNotice message={error} />
          <PrimaryButton title="→  Masuk" onPress={submit} loading={loading} />
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              dispatch(guestEntered());
              router.replace('/(private)/(tabs)/home');
            }}
            style={[styles.button, styles.buttonSecondary]}
          >
            <Text style={[styles.buttonText, styles.buttonTextSecondary]}>Lihat resep sebagai tamu</Text>
          </Pressable>
          <Text style={{ textAlign: 'center', color: COLORS.muted, fontSize: 10 }}>
            Belum punya akun? <Link href="/(auth)/register" style={{ color: COLORS.accent, fontWeight: '700' }}>Daftar sekarang</Link>
          </Text>
        </View>
        <View style={{ flex: 1, justifyContent: 'flex-end', marginTop: 30, borderTopWidth: 1, borderTopColor: COLORS.border, paddingTop: 14 }}>
          <Text style={styles.eyebrow}>▣  RESEP RUMAHAN, LANGKAH DEMI LANGKAH</Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
