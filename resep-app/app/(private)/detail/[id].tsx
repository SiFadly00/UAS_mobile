import { useEffect, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { ApiError, api, type Recipe } from '../../../src/api';
import { RecipeMediaPreview, RecipePhoto } from '../../../src/components/RecipeMediaPreview';
import { foodImage } from '../../../src/foodImages';
import { runRecipe } from '../../../src/recipeSlice';
import { useAppDispatch, useAppSelector } from '../../../src/store';
import { COLORS } from '../../../src/styles/tokens';
import { ConfirmModal, ErrorNotice, ScreenHeader, styles } from '../../../src/ui';

export default function RecipeDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const dispatch = useAppDispatch();
  const token = useAppSelector((state) => state.auth.token);
  const user = useAppSelector((state) => state.auth.user);
  const cached = useAppSelector((state) => state.recipes.items.find((item) => item.id === Number(id)));
  const [recipe, setRecipe] = useState<Recipe | null>(cached || null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(!cached);
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  useEffect(() => {
    let active = true;
    if (cached) {
      setRecipe(cached);
      setLoading(false);
      return () => { active = false; };
    }
    if (!id) return;
    setLoading(true);
    api<Recipe>(`/api/recipes/${encodeURIComponent(id)}`, 'GET', undefined, token || undefined)
      .then((value) => {
        if (active) setRecipe(value);
      })
      .catch((cause) => setError(cause instanceof ApiError ? cause.message : 'Resep gagal dimuat.'))
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [cached, id, token]);

  async function toggleFavorite() {
    if (!recipe) return;
    const result = await dispatch(runRecipe({ method: 'PATCH', path: `/api/recipes/${recipe.id}/favorite` }));
    if (runRecipe.rejected.match(result)) {
      setError(result.payload || 'Status favorit gagal diubah.');
      return;
    }
    setRecipe(result.payload.find((item) => item.id === recipe.id) || recipe);
  }

  async function deleteRecipe() {
    if (!recipe) return;
    const result = await dispatch(runRecipe({ method: 'DELETE', path: `/api/recipes/${recipe.id}` }));
    if (runRecipe.fulfilled.match(result)) {
      setConfirmingDelete(false);
      router.replace('/(private)/(tabs)/profile');
    } else {
      setConfirmingDelete(false);
      setError(result.payload || 'Resep gagal dihapus.');
    }
  }

  if (loading) {
    return <View style={[styles.page, { alignItems: 'center', justifyContent: 'center' }]}><Text style={styles.body}>Memuat resep...</Text></View>;
  }
  if (!recipe) {
    return <View style={[styles.page, styles.pageContent]}><ScreenHeader title="Detail resep" onBack={() => router.back()} /><ErrorNotice message={error || 'Resep tidak ditemukan.'} /></View>;
  }

  const ingredients = recipe.ingredients.split(/\r?\n|,(?=\s*)/).map((value) => value.trim()).filter(Boolean);
  const instructions = recipe.instructions.split(/\r?\n/).map((value) => value.trim()).filter(Boolean);

  return (
    <ScrollView style={styles.page} contentContainerStyle={[styles.pageContent, { paddingTop: 16 }]} showsVerticalScrollIndicator={false}>
      <ScreenHeader
        title="Detail resep"
        onBack={() => router.back()}
        right={token ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={recipe.is_favorite ? 'Hapus dari favorit' : 'Simpan ke favorit'}
            onPress={() => { void toggleFavorite(); }}
            style={[styles.headerIconButton, { backgroundColor: COLORS.accentSoft }]}
          >
            <Ionicons name={recipe.is_favorite ? 'heart' : 'heart-outline'} size={18} color={COLORS.accent} />
          </Pressable>
        ) : undefined}
      />

      <View style={{ height: 205, borderRadius: 14, overflow: 'hidden', backgroundColor: COLORS.accentSoft }}>
        {recipe.photo_url ? (
          <RecipeMediaPreview uri={recipe.photo_url} kind="photo" token={token || undefined} protectedMedia style={{ width: '100%', height: '100%', position: 'absolute' }} />
        ) : (
          <RecipePhoto uri={null} fallback={foodImage(recipe)} style={{ width: '100%', height: '100%', position: 'absolute' }} />
        )}
        <View style={{ flex: 1, justifyContent: 'flex-end', alignItems: 'flex-end', padding: 10 }}>
          <Text style={{ color: COLORS.surface, fontSize: 10, backgroundColor: 'rgba(32,22,12,0.62)', borderRadius: 999, paddingHorizontal: 9, paddingVertical: 6 }}>
            ◷  {recipe.prep_time}
          </Text>
        </View>
      </View>

      <View style={{ gap: 5 }}>
        <Text style={styles.eyebrow}>{recipe.category.toUpperCase()}  /  RESEP RUMAHAN</Text>
        <Text style={[styles.heading, { fontSize: 27 }]}>{recipe.title}</Text>
        <Text style={styles.subtitle}>{ingredients.slice(0, 3).join(', ')}</Text>
      </View>

      <View style={{ height: 1, backgroundColor: COLORS.border }} />
      {recipe.video_url && (
        <View style={{ gap: 10 }}>
          <Text style={[styles.title, { fontSize: 19 }]}>Video cara memasak</Text>
          <RecipeMediaPreview
            uri={recipe.video_url}
            kind="video"
            token={token || undefined}
            protectedMedia
            style={{ width: '100%', height: 220, borderRadius: 12, overflow: 'hidden', backgroundColor: COLORS.accentSoft }}
          />
        </View>
      )}
      <View style={{ gap: 11 }}>
        <Text style={[styles.title, { fontSize: 19 }]}>Bahan-bahan</Text>
        {ingredients.map((ingredient, index) => (
          <View key={`${ingredient}-${index}`} style={styles.spread}>
            <Text style={styles.body}>{ingredient}</Text>
            <Text style={styles.caption}>•</Text>
          </View>
        ))}
      </View>

      <View style={{ height: 1, backgroundColor: COLORS.border }} />
      <View style={{ gap: 12 }}>
        <Text style={[styles.title, { fontSize: 19 }]}>Cara membuat</Text>
        {instructions.map((instruction, index) => (
          <View key={`${instruction}-${index}`} style={styles.row}>
            <View style={{ width: 25, height: 25, borderRadius: 13, backgroundColor: COLORS.accentSoft, alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ color: COLORS.accent, fontSize: 9, fontWeight: '700' }}>{String(index + 1).padStart(2, '0')}</Text>
            </View>
            <Text style={[styles.body, { flex: 1 }]}>{instruction}</Text>
          </View>
        ))}
      </View>

      <ErrorNotice message={error} />
      {user?.id === recipe.user_id && <View style={styles.row}>
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push({ pathname: '/(private)/edit/[id]', params: { id: String(recipe.id) } })}
          style={[styles.button, styles.buttonSecondary, { flex: 1, flexDirection: 'row', gap: 6 }]}
        >
          <Ionicons name="pencil-outline" size={15} color={COLORS.accent} />
          <Text style={[styles.buttonText, styles.buttonTextSecondary]}>Edit resep</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          onPress={() => setConfirmingDelete(true)}
          style={[styles.button, { backgroundColor: COLORS.accentSoft, flexDirection: 'row', gap: 6 }]}
        >
          <Ionicons name="trash-outline" size={15} color={COLORS.accent} />
          <Text style={[styles.buttonText, styles.buttonTextSecondary]}>Hapus</Text>
        </Pressable>
      </View>}
      <ConfirmModal
        visible={confirmingDelete}
        title="Hapus resep ini?"
        message={`“${recipe.title}” akan dihapus dari koleksi dapurmu. Tindakan ini tidak dapat dibatalkan.`}
        onCancel={() => setConfirmingDelete(false)}
        onConfirm={() => { void deleteRecipe(); }}
      />
    </ScrollView>
  );
}
