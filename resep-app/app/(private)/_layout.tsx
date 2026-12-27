import { Stack } from 'expo-router';
import { COLORS } from '../../src/styles/tokens';
import { useAppSelector } from '../../src/store';

export default function PrivateLayout() {
  const token = useAppSelector((state) => state.auth.token);

  return (
    <Stack screenOptions={{ contentStyle: { backgroundColor: COLORS.background } }}>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="detail/[id]" options={{ headerShown: false }} />
      <Stack.Protected guard={!!token}>
        <Stack.Screen name="favorites" options={{ headerShown: false }} />
        <Stack.Screen name="create" options={{ headerShown: false }} />
        <Stack.Screen name="edit/[id]" options={{ headerShown: false }} />
      </Stack.Protected>
    </Stack>
  );
}
