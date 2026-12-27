import { useEffect, useState } from 'react';
import { ActivityIndicator, Image, Platform, StyleSheet, Text, View, type ImageSourcePropType, type StyleProp, type ViewStyle } from 'react-native';
import { VideoView, useVideoPlayer } from 'expo-video';
import { mediaUrl } from '../api';
import { COLORS } from '../styles/tokens';

function useMediaSource(uri: string | null, token?: string, protectedMedia = false) {
  const [webUri, setWebUri] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (Platform.OS !== 'web' || !protectedMedia || !uri || !token) {
      setWebUri(null);
      setLoading(false);
      setError(null);
      return;
    }

    const controller = new AbortController();
    let active = true;
    let objectUrl: string | null = null;
    setWebUri(null);
    setLoading(true);
    setError(null);

    fetch(mediaUrl(uri), {
      headers: { Authorization: `Bearer ${token}` },
      signal: controller.signal,
    })
      .then((response) => {
        if (!response.ok) throw new Error('Media resep tidak dapat dimuat.');
        return response.blob();
      })
      .then((blob) => {
        const nextObjectUrl = URL.createObjectURL(blob);
        if (active) {
          objectUrl = nextObjectUrl;
          setWebUri(nextObjectUrl);
        } else {
          URL.revokeObjectURL(nextObjectUrl);
        }
      })
      .catch((cause: unknown) => {
        if (active && !controller.signal.aborted) {
          setError(cause instanceof Error ? cause.message : 'Media resep tidak dapat dimuat.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
      controller.abort();
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [protectedMedia, token, uri]);

  if (!uri) return { uri: null, headers: undefined, loading: false, error: null };
  if (!protectedMedia) return { uri, headers: undefined, loading: false, error: null };
  if (!token) return { uri: mediaUrl(uri), headers: undefined, loading: false, error: null };
  if (Platform.OS === 'web') return { uri: webUri, headers: undefined, loading, error };
  return {
    uri: mediaUrl(uri),
    headers: { Authorization: `Bearer ${token}` },
    loading: false,
    error: null,
  };
}

export function RecipeMediaPreview({
  uri,
  kind,
  token,
  protectedMedia = false,
  style,
}: {
  uri: string | null;
  kind: 'photo' | 'video';
  token?: string;
  protectedMedia?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const media = useMediaSource(uri, token, protectedMedia);
  const videoSource = kind === 'video' && media.uri
    ? media.headers ? { uri: media.uri, headers: media.headers } : media.uri
    : null;
  const player = useVideoPlayer(videoSource);

  if (media.loading) {
    return <View style={[{ alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.accentSoft }, style]}><ActivityIndicator color={COLORS.accent} /></View>;
  }
  if (media.error) {
    return <View accessibilityRole="alert" style={[{ alignItems: 'center', justifyContent: 'center', padding: 12, backgroundColor: COLORS.accentSoft }, style]}><Text style={{ color: COLORS.muted, fontSize: 11 }}>{media.error}</Text></View>;
  }
  if (!media.uri) return null;

  if (kind === 'photo') {
    return (
      <View style={[{ overflow: 'hidden' }, style]}>
        <Image accessibilityLabel="Foto resep" source={{ uri: media.uri, headers: media.headers }} resizeMode="cover" style={StyleSheet.absoluteFill} />
      </View>
    );
  }
  return <VideoView player={player} nativeControls contentFit="contain" style={style} />;
}

export function RecipePhoto({
  uri,
  token,
  fallback,
  style,
}: {
  uri: string | null;
  token?: string;
  fallback: ImageSourcePropType;
  style?: StyleProp<ViewStyle>;
}) {
  const media = useMediaSource(uri, token, Boolean(uri));
  if (media.error) {
    return (
      <View accessibilityRole="alert" style={[{ alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.accentSoft }, style]}>
        <Text style={{ color: COLORS.muted, fontSize: 10 }}>Foto resep gagal dimuat.</Text>
      </View>
    );
  }
  const source = media.uri ? { uri: media.uri, headers: media.headers } : fallback;
  return (
    <View style={[{ overflow: 'hidden' }, style]}>
      <Image accessibilityLabel="Foto resep" source={source} resizeMode="cover" style={StyleSheet.absoluteFill} />
    </View>
  );
}
