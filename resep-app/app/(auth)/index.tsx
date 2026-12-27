import { ImageBackground, Pressable, ScrollView, Text, View, useWindowDimensions } from 'react-native';
import { Link, router } from 'expo-router';
import { useAppDispatch } from '../../src/store';
import { guestEntered } from '../../src/authSlice';
import { BrandMark, styles } from '../../src/ui';
import { COLORS, SPACE } from '../../src/styles/tokens';

export default function WelcomeScreen() {
  const dispatch = useAppDispatch();
  const { height } = useWindowDimensions();
  const heroHeight = Math.min(Math.max(height * 0.53, 330), 540);

  return (
    <ScrollView style={styles.page} contentContainerStyle={{ flexGrow: 1 }}>
      <ImageBackground source={require('../../assets/images/food-grill.jpg')} resizeMode="cover" style={{ height: heroHeight, justifyContent: 'space-between', padding: 18 }}>
        <View style={{ alignSelf: 'flex-start', borderRadius: 12, padding: 8, backgroundColor: 'rgba(255,252,246,0.94)' }}>
          <BrandMark />
        </View>
        <View style={{ alignSelf: 'flex-start', backgroundColor: 'rgba(255,252,246,0.94)', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 999 }}>
          <Text style={styles.eyebrow}>EDISI 01  /  RESEP NUSANTARA</Text>
        </View>
      </ImageBackground>

      <View style={{ flex: 1, paddingHorizontal: 22, paddingTop: 22, paddingBottom: 18, gap: 12, backgroundColor: COLORS.background, maxWidth: 520, width: '100%', alignSelf: 'center' }}>
        <Text style={styles.eyebrow}>DARI DAPUR KE MEJA</Text>
        <Text style={{ color: COLORS.text, fontSize: 33, lineHeight: 36, fontFamily: 'serif' }}>
          Masak enak,{'\n'}<Text style={{ color: COLORS.accent, fontStyle: 'italic' }}>mulai di sini.</Text>
        </Text>
        <Text style={styles.subtitle}>Jelajahi resep rumahan, catat cara masaknya, dan simpan yang paling kamu suka.</Text>
        <Pressable accessibilityRole="button" onPress={() => router.push('/(auth)/login')} style={({ pressed }) => [styles.button, styles.buttonPrimary, pressed && styles.pressed]}>
          <Text style={styles.buttonText}>→  Masuk</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          onPress={() => {
            dispatch(guestEntered());
            router.replace('/(private)/(tabs)/home');
          }}
          style={({ pressed }) => [styles.button, styles.buttonSecondary, pressed && styles.pressed]}
        >
          <Text style={[styles.buttonText, styles.buttonTextSecondary]}>Jelajahi sebagai tamu</Text>
        </Pressable>
        <Text style={{ textAlign: 'center', color: COLORS.muted, fontSize: 10 }}>
          Belum punya akun?{' '}
          <Link href="/(auth)/register" style={{ color: COLORS.accent, fontWeight: '700' }}>Daftar sekarang</Link>
        </Text>
        <View style={{ height: SPACE.xs }} />
      </View>
    </ScrollView>
  );
}
