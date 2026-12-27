import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import type { Recipe } from '../../../src/api';
import { RecipePhoto } from '../../../src/components/RecipeMediaPreview';
import { foodImage } from '../../../src/foodImages';
import { guestExited, signedOut } from '../../../src/authSlice';
import { clearToken } from '../../../src/session';
import { runRecipe } from '../../../src/recipeSlice';
import { useAppDispatch, useAppSelector } from '../../../src/store';
import { COLORS } from '../../../src/styles/tokens';
import { ConfirmModal, ErrorNotice, PrimaryButton, styles } from '../../../src/ui';

export default function ProfileScreen() {
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);
  const token = useAppSelector((state) => state.auth.token);
  const recipes = useAppSelector((state) => state.recipes.items);
  const error = useAppSelector((state) => state.recipes.error);
  const ownedRecipes = recipes.filter((recipe) => recipe.user_id === user?.id);
  const [deleteTarget, setDeleteTarget] = useState<Recipe | null>(null);
  const favorites = recipes.filter((recipe) => recipe.is_favorite);

  async function logout() {
    dispatch(signedOut());
    try {
      await clearToken();
    } catch (cause) {
      console.error('Gagal menghapus token sesi:', cause);
    }
  }

  async function deleteRecipe() {
    if (!deleteTarget) return;
    const result = await dispatch(runRecipe({ method: 'DELETE', path: `/api/recipes/${deleteTarget.id}` }));
    setDeleteTarget(null);
    if (runRecipe.rejected.match(result)) {
      console.error(result.payload || 'Resep gagal dihapus.');
    }
  }

  if (!token) {
    return (
      <View style={[styles.page, styles.pageContent, { justifyContent: 'center', gap: 14 }]}>
        <Text style={{ fontSize: 38, textAlign: 'center' }}>🍲</Text>
        <Text style={[styles.heading, { textAlign: 'center' }]}>Kamu sedang menjelajah sebagai tamu</Text>
        <Text style={[styles.caption, { textAlign: 'center' }]}>
          Semua resep publik bisa dilihat tanpa akun. Masuk untuk mengunggah resep dan menyimpan favorit.
        </Text>
        <PrimaryButton
          title="Masuk atau daftar"
          onPress={() => {
            dispatch(guestExited());
            router.replace('/(auth)/login');
          }}
        />
        <Pressable onPress={() => router.replace('/(private)/(tabs)/home')} style={{ padding: 10 }}>
          <Text style={[styles.caption, { textAlign: 'center', color: COLORS.accent }]}>Kembali ke resep</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <ScrollView style={styles.page} contentContainerStyle={[styles.pageContent, { paddingTop: 22, gap: 16 }]} showsVerticalScrollIndicator={false}>
      <View style={styles.spread}>
        <Text style={styles.heading}>Profil</Text>
        <View style={styles.spread}>
          <View style={{ paddingHorizontal: 10, paddingVertical: 6, backgroundColor: COLORS.accentSoft, borderRadius: 999 }}>
            <Text style={styles.eyebrow}>DAPUR SAYA</Text>
          </View>
          <Pressable accessibilityRole="button" accessibilityLabel="Keluar" onPress={logout} style={{ marginLeft: 8, padding: 5 }}>
            <Ionicons name="log-out-outline" size={18} color={COLORS.accent} />
          </Pressable>
        </View>
      </View>

      <View style={styles.profileSummary}>
        <View style={styles.row}>
          <View style={styles.avatar}>
            <Ionicons name="person-outline" size={24} color={COLORS.accent} />
          </View>
          <View style={{ flex: 1, gap: 3 }}>
            <Text style={[styles.title, { fontSize: 20 }]}>{user?.name || 'Koki rumahan'}</Text>
            <Text style={styles.caption}>Kreator resep rumahan</Text>
          </View>
        </View>
        <View style={styles.row}>
          <Pressable onPress={() => router.push('/(private)/favorites')} style={styles.statBox}>
            <View style={styles.row}>
              <Ionicons name="heart-outline" size={14} color={COLORS.accent} />
              <Text style={{ color: COLORS.text, fontSize: 16, fontWeight: '700' }}>{favorites.length}</Text>
              <Ionicons name="chevron-forward" size={13} color={COLORS.accent} />
            </View>
            <Text style={styles.caption}>Resep disukai</Text>
          </Pressable>
          <View style={styles.statBox}>
            <View style={styles.row}>
              <Ionicons name="book-outline" size={14} color={COLORS.accent} />
              <Text style={{ color: COLORS.text, fontSize: 16, fontWeight: '700' }}>{ownedRecipes.length}</Text>
            </View>
            <Text style={styles.caption}>Resep diunggah</Text>
          </View>
        </View>
      </View>

      <View style={[styles.spread, { marginTop: 2 }]}>
        <Text style={styles.title}>Resep saya</Text>
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push('/(private)/create')}
          style={[styles.button, styles.buttonPrimary, { minHeight: 36, paddingHorizontal: 11, flexDirection: 'row', gap: 5 }]}
        >
          <Ionicons name="add" size={16} color={COLORS.surface} />
          <Text style={[styles.buttonText, { fontSize: 10 }]}>Tambah resep</Text>
        </Pressable>
      </View>
      <ErrorNotice message={error} />

      {ownedRecipes.length ? ownedRecipes.map((recipe) => (
        <View key={recipe.id} style={styles.recipeRow}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Buka ${recipe.title}`}
            onPress={() => router.push({ pathname: '/(private)/detail/[id]', params: { id: String(recipe.id) } })}
          >
            <RecipePhoto
              uri={recipe.photo_url}
              token={token || undefined}
              fallback={foodImage(recipe)}
              style={{ width: 52, height: 52, borderRadius: 8, backgroundColor: COLORS.accentSoft }}
            />
          </Pressable>
          <Pressable
            onPress={() => router.push({ pathname: '/(private)/detail/[id]', params: { id: String(recipe.id) } })}
            style={{ flex: 1, minWidth: 0, gap: 3 }}
          >
            <Text numberOfLines={1} style={{ color: COLORS.text, fontFamily: 'serif', fontSize: 15 }}>{recipe.title}</Text>
            <Text numberOfLines={1} style={styles.caption}>{recipe.prep_time}  ·  Terbit</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Edit ${recipe.title}`}
            onPress={() => router.push({ pathname: '/(private)/edit/[id]', params: { id: String(recipe.id) } })}
            style={styles.iconCircle}
          >
            <Ionicons name="pencil-outline" size={14} color={COLORS.accent} />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Hapus ${recipe.title}`}
            onPress={() => setDeleteTarget(recipe)}
            style={styles.iconCircle}
          >
            <Ionicons name="trash-outline" size={14} color={COLORS.accent} />
          </Pressable>
        </View>
      )) : (
        <View style={{ padding: 14, gap: 6, backgroundColor: '#F3EBDD', borderRadius: 12 }}>
          <Text style={styles.caption}>Kamu bisa memperbarui atau menghapus resep dari daftar unggahan ini.</Text>
          <Text style={styles.caption}>Resep pertamamu belum ada. Tambahkan resep untuk mulai mengisi dapurmu.</Text>
        </View>
      )}

      <ConfirmModal
        visible={deleteTarget !== null}
        title="Hapus resep ini?"
        message={deleteTarget ? `“${deleteTarget.title}” akan dihapus dari profilmu. Tindakan ini tidak dapat dibatalkan.` : ''}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => { void deleteRecipe(); }}
      />
    </ScrollView>
  );
}
