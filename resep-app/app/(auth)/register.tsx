import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, Text, View } from 'react-native';
import { Link, router } from 'expo-router';
import { ApiError, api } from '../../src/api';
import { BrandMark, ErrorNotice, FormField, Password, PrimaryButton, ScreenHeader, styles } from '../../src/ui';
import { COLORS } from '../../src/styles/tokens';

function utf8ByteLength(value: string) {
  let length = 0;
  for (const character of value) {
    const codePoint = character.codePointAt(0) || 0;
    length += codePoint <= 0x7f ? 1 : codePoint <= 0x7ff ? 2 : codePoint <= 0xffff ? 3 : 4;
  }
  return length;
}

export default function RegisterScreen() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit() {
    setError(null);
    if (!name.trim()) return setError('Nama wajib diisi.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return setError('Format email tidak valid.');
    if (password.length < 8) return setError('Password minimal 8 karakter.');
    if (utf8ByteLength(password) > 72) return setError('Password maksimal 72 byte UTF-8.');
    if (password !== confirmation) return setError('Konfirmasi password tidak sama.');

    setLoading(true);
    try {
      await api<{ user: { id: number; name: string; email: string } }>('/api/auth/register', 'POST', {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
      });
      Alert.alert('Pendaftaran berhasil', 'Silakan masuk dengan akun yang baru dibuat.');
      router.replace('/(auth)/login');
    } catch (cause) {
      setError(cause instanceof ApiError ? cause.message : 'Pendaftaran gagal. Coba lagi.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView style={styles.page} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={[styles.authContent, { justifyContent: 'flex-start', paddingTop: 18 }]} keyboardShouldPersistTaps="handled">
        <ScreenHeader title="Daftar akun" onBack={() => router.back()} />
        <View style={{ marginTop: 14, gap: 14 }}>
          <BrandMark />
          <View style={{ gap: 7 }}>
            <Text style={styles.eyebrow}>BUAT AKUN</Text>
            <Text style={styles.heading}>Mulai petualangan{'\n'}rasamu.</Text>
            <Text style={styles.subtitle}>Simpan resep favorit dan bagikan kreasi dari dapurmu.</Text>
          </View>
          <FormField label="Nama lengkap" value={name} onChangeText={setName} placeholder="Contoh: Rani Pratama" autoCapitalize="words" />
          <FormField label="Email" value={email} onChangeText={setEmail} placeholder="nama@contoh.com" keyboardType="email-address" autoCapitalize="none" autoComplete="email" />
          <View style={{ gap: 6 }}>
            <Text style={styles.label}>Kata sandi</Text>
            <Password value={password} onChangeText={setPassword} placeholder="Minimal 8 karakter" autoComplete="new-password" />
          </View>
          <View style={{ gap: 6 }}>
            <Text style={styles.label}>Konfirmasi kata sandi</Text>
            <Password value={confirmation} onChangeText={setConfirmation} placeholder="Ulangi kata sandi" autoComplete="new-password" />
          </View>
          <ErrorNotice message={error} />
          <PrimaryButton title="→  Buat akun" onPress={submit} loading={loading} />
          <Text style={{ textAlign: 'center', color: COLORS.muted, fontSize: 10 }}>
            Sudah punya akun? <Link href="/(auth)/login" style={{ color: COLORS.accent, fontWeight: '700' }}>Masuk</Link>
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
