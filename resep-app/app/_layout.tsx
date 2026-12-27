import { useEffect } from 'react';
import { ActivityIndicator, Platform, View } from 'react-native';
import { Provider } from 'react-redux';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { ApiError, api, type User } from '../src/api';
import { signedIn, signedOut } from '../src/authSlice';
import { loadToken, clearToken } from '../src/session';
import { store, useAppSelector } from '../src/store';
import { COLORS } from '../src/styles/tokens';

function Navigation() {
  const { ready, token, guest } = useAppSelector((state) => state.auth);

  useEffect(() => {
    let active = true;
    async function restore() {
      try {
        const savedToken = await loadToken();
        if (!savedToken) {
          if (active) store.dispatch(signedOut());
          return;
        }
        const response = await api<{ user: User }>('/api/auth/me', 'GET', undefined, savedToken);
        if (active) store.dispatch(signedIn({ token: savedToken, user: response.user }));
      } catch (error) {
        if (error instanceof ApiError && error.status === 401) {
          try {
            await clearToken();
          } catch (storageError) {
            console.error('Gagal menghapus token sesi:', storageError);
          }
        } else {
          console.error('Gagal memulihkan sesi:', error);
        }
        if (active) store.dispatch(signedOut());
      }
    }
    void restore();
    return () => {
      active = false;
    };
  }, []);

  if (!ready && Platform.OS !== 'web') {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.background }}>
        <ActivityIndicator size="large" color={COLORS.accent} />
      </View>
    );
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Protected guard={!token && !guest}>
        <Stack.Screen name="(auth)" />
      </Stack.Protected>
      <Stack.Protected guard={!!token || guest}>
        <Stack.Screen name="(private)" />
      </Stack.Protected>
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <Provider store={store}>
        <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: COLORS.background }}>
          <StatusBar style="dark" />
          <Navigation />
        </SafeAreaView>
      </Provider>
    </SafeAreaProvider>
  );
}
