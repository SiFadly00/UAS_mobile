import { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import type { ImagePickerAsset } from 'expo-image-picker';
import { router } from 'expo-router';
import type { RecipeDraft } from '../../src/api';
import { RecipeMediaField } from '../../src/components/RecipeMediaField';
import { uploadRecipeMedia } from '../../src/recipeMediaUpload';
import { RECIPE_CATEGORIES } from '../../src/hooks/useRecipeSearch';
import { runRecipe } from '../../src/recipeSlice';
import { useAppDispatch, useAppSelector } from '../../src/store';
import { COLORS } from '../../src/styles/tokens';
import { CategorySelect, ErrorNotice, FormField, PrimaryButton, ScreenHeader, styles } from '../../src/ui';

export default function CreateRecipeScreen() {
  const dispatch = useAppDispatch();
  const token = useAppSelector((state) => state.auth.token);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<string>('Sarapan');
  const [prepTime, setPrepTime] = useState('');
  const [ingredients, setIngredients] = useState('');
  const [instructions, setInstructions] = useState('');
  const [photo, setPhoto] = useState<ImagePickerAsset | null>(null);
  const [video, setVideo] = useState<ImagePickerAsset | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit() {
    if ([title, category, prepTime, ingredients, instructions].some((value) => !value.trim())) {
      setError('Semua kolom wajib diisi.');
      return;
    }

    setError(null);
    setLoading(true);
    const recipe: RecipeDraft = {
      title: title.trim(),
      category,
      prep_time: prepTime.trim(),
      ingredients: ingredients.trim(),
      instructions: instructions.trim(),
    };
    try {
      const result = await dispatch(runRecipe({ method: 'POST', body: recipe }));
      if (!runRecipe.fulfilled.match(result)) {
        setError(result.payload || 'Resep gagal disimpan.');
        return;
      }
      const created = result.payload.find((item) => item.title === recipe.title);
      if (!created) throw new Error('Resep tersimpan, tetapi tidak dapat ditemukan untuk mengunggah media.');
      if (photo || video) {
        try {
          if (!token) throw new Error('Sesi berakhir. Silakan masuk kembali untuk mengunggah media.');
          if (photo) await uploadRecipeMedia(created.id, 'photo', photo, token);
          if (video) await uploadRecipeMedia(created.id, 'video', video, token);
        } catch (cause) {
          const cleanup = await dispatch(runRecipe({ method: 'DELETE', path: `/api/recipes/${created.id}` }));
          if (runRecipe.rejected.match(cleanup)) {
            console.error('Resep gagal dibersihkan setelah unggah media gagal:', cleanup.payload);
          }
          setError(cause instanceof Error ? cause.message : 'Unggah foto/video gagal.');
          return;
        }
        await dispatch(runRecipe({ method: 'GET' }));
      }
      router.back();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'File media gagal disiapkan.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <ScrollView style={styles.page} contentContainerStyle={[styles.pageContent, { paddingTop: 16 }]} keyboardShouldPersistTaps="handled">
      <ScreenHeader title="Resep saya" onBack={() => router.back()} />
      <View style={{ gap: 5 }}>
        <Text style={styles.eyebrow}>BAGIKAN KREASIMU</Text>
        <Text style={styles.heading}>Tambah resep</Text>
      </View>
      <FormField label="Judul masakan" value={title} onChangeText={setTitle} placeholder="Contoh: Ayam bakar taliwang" />
      <View style={styles.row}>
        <View style={{ flex: 1, gap: 8 }}>
          <CategorySelect label="Kategori" value={category} onChange={setCategory} options={RECIPE_CATEGORIES.slice(1)} />
        </View>
        <View style={{ flex: 1 }}>
          <FormField label="Durasi memasak" value={prepTime} onChangeText={setPrepTime} placeholder="Contoh: 30 menit" />
        </View>
      </View>
      <FormField label="Bahan-bahan" value={ingredients} onChangeText={setIngredients} placeholder="Tuliskan bahan dan takarannya" multiline />
      <FormField label="Cara membuat" value={instructions} onChangeText={setInstructions} placeholder="Tuliskan langkah memasak secara berurutan" multiline />
      <View style={{ gap: 12 }}>
        <RecipeMediaField label="Foto masakan (opsional)" kind="photo" selected={photo} onSelect={setPhoto} onError={setError} />
        <RecipeMediaField label="Video cara memasak (opsional)" kind="video" selected={video} onSelect={setVideo} onError={setError} />
      </View>
      <Text style={{ color: COLORS.muted, fontSize: 10, lineHeight: 16 }}>
        Tip: pisahkan bahan atau langkah dengan baris baru agar lebih mudah dibaca.
      </Text>
      <ErrorNotice message={error} />
      <PrimaryButton title="✓  Terbitkan resep" onPress={submit} loading={loading} />
    </ScrollView>
  );
}
