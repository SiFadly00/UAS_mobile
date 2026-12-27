import { useState } from 'react';
import { launchImageLibraryAsync } from 'expo-image-picker';
import type { ImagePickerAsset } from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { Pressable, Text, View } from 'react-native';
import { COLORS } from '../styles/tokens';
import { styles } from '../ui';
import { RecipeMediaPreview } from './RecipeMediaPreview';

export const MAX_PHOTO_SIZE = 10 * 1024 * 1024;
export const MAX_VIDEO_SIZE = 50 * 1024 * 1024;

export function RecipeMediaField({
  label,
  kind,
  selected,
  existingUrl,
  removeExisting,
  token,
  onSelect,
  onRemoveExisting,
  onError,
}: {
  label: string;
  kind: 'photo' | 'video';
  selected: ImagePickerAsset | null;
  existingUrl?: string | null;
  removeExisting?: boolean;
  token?: string;
  onSelect: (asset: ImagePickerAsset | null) => void;
  onRemoveExisting?: () => void;
  onError: (message: string | null) => void;
}) {
  const [picking, setPicking] = useState(false);
  const uri = selected?.uri || (!removeExisting ? existingUrl || null : null);
  const protectedMedia = !selected && Boolean(existingUrl) && !removeExisting;
  const maxSize = kind === 'photo' ? MAX_PHOTO_SIZE : MAX_VIDEO_SIZE;

  async function pickMedia() {
    onError(null);
    setPicking(true);
    try {
      const result = await launchImageLibraryAsync({
        mediaTypes: kind === 'photo' ? ['images'] : ['videos'],
        allowsEditing: kind === 'photo',
        quality: kind === 'photo' ? 0.85 : undefined,
      });
      if (result.canceled) return;
      const asset = result.assets[0];
      if (!asset) return;
      if (asset.fileSize !== undefined && asset.fileSize > maxSize) {
        onError(`Ukuran ${kind === 'photo' ? 'foto' : 'video'} maksimal ${kind === 'photo' ? '10' : '50'} MB.`);
        return;
      }
      onSelect(asset);
    } catch (cause) {
      onError(cause instanceof Error ? cause.message : `Tidak dapat memilih ${kind === 'photo' ? 'foto' : 'video'}.`);
    } finally {
      setPicking(false);
    }
  }

  function removeMedia() {
    onSelect(null);
    if (existingUrl) onRemoveExisting?.();
  }

  return (
    <View style={{ gap: 7 }}>
      <Text style={styles.label}>{label}</Text>
      <View style={{ borderWidth: 1, borderColor: COLORS.border, borderRadius: 12, overflow: 'hidden', backgroundColor: COLORS.surface }}>
        {uri ? (
          <RecipeMediaPreview
            uri={uri}
            kind={kind}
            token={token}
            protectedMedia={protectedMedia}
            style={{ width: '100%', height: 150, backgroundColor: COLORS.accentSoft }}
          />
        ) : (
          <View style={{ height: 110, alignItems: 'center', justifyContent: 'center', gap: 5, backgroundColor: '#F3EBDD' }}>
            <Ionicons name={kind === 'photo' ? 'image-outline' : 'videocam-outline'} size={25} color={COLORS.accent} />
            <Text style={{ color: COLORS.muted, fontSize: 11 }}>Belum ada {kind === 'photo' ? 'foto' : 'video'}</Text>
          </View>
        )}
        <View style={{ flexDirection: 'row', gap: 8, padding: 9 }}>
          <Pressable
            accessibilityRole="button"
            onPress={() => { void pickMedia(); }}
            disabled={picking}
            style={[styles.button, styles.buttonSecondary, { flex: 1, minHeight: 38, flexDirection: 'row', gap: 6 }]}
          >
            <Ionicons name={kind === 'photo' ? 'image-outline' : 'videocam-outline'} size={15} color={COLORS.accent} />
            <Text style={[styles.buttonText, styles.buttonTextSecondary, { fontSize: 11 }]}>{picking ? 'Memilih...' : uri ? 'Ganti' : 'Pilih'}</Text>
          </Pressable>
          {uri && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Hapus ${kind === 'photo' ? 'foto' : 'video'}`}
              onPress={removeMedia}
              style={[styles.button, styles.buttonSecondary, { minHeight: 38, paddingHorizontal: 12 }]}
            >
              <Ionicons name="trash-outline" size={15} color={COLORS.accent} />
            </Pressable>
          )}
        </View>
      </View>
      <Text style={styles.caption}>Maks. {kind === 'photo' ? '10 MB' : '50 MB'}</Text>
    </View>
  );
}
