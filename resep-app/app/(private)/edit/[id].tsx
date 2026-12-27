import { useEffect, useState } from 'react';
import { ScrollView, Text } from 'react-native';
import type { ImagePickerAsset } from 'expo-image-picker';
import { router, useLocalSearchParams } from 'expo-router';
import { ApiError, api, type Recipe } from '../../../src/api';
import { RecipeMediaField } from '../../../src/components/RecipeMediaField';
import { removeRecipeMedia, uploadRecipeMedia } from '../../../src/recipeMediaUpload';
import { RECIPE_CATEGORIES } from '../../../src/hooks/useRecipeSearch';
import { runRecipe } from '../../../src/recipeSlice';
import { useAppDispatch, useAppSelector } from '../../../src/store';
import { CategorySelect, ErrorNotice, FormField, PrimaryButton, ScreenHeader, styles } from '../../../src/ui';

export default function EditRecipeScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const dispatch = useAppDispatch();
  const token = useAppSelector((state) => state.auth.token);
  const cached = useAppSelector((state) => state.recipes.items.find((item) => item.id === Number(id)));
  const [recipe, setRecipe] = useState<Recipe | null>(cached || null);
  const [title, setTitle] = useState(cached?.title || '');
  const [category, setCategory] = useState(cached?.category || 'Sarapan');
  const [prepTime, setPrepTime] = useState(cached?.prep_time || '');
  const [ingredients, setIngredients] = useState(cached?.ingredients || '');
  const [instructions, setInstructions] = useState(cached?.instructions || '');
  const [photo, setPhoto] = useState<ImagePickerAsset | null>(null);
  const [video, setVideo] = useState<ImagePickerAsset | null>(null);
  const [removePhoto, setRemovePhoto] = useState(false);
  const [removeVideo, setRemoveVideo] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(!cached);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    if (cached) {
      setRecipe(cached);
      setTitle(cached.title);
      setCategory(cached.category);
      setPrepTime(cached.prep_time);
      setIngredients(cached.ingredients);
      setInstructions(cached.instructions);
      setLoading(false);
      return () => { active = false; };
    }
    if (!token || !id) return;
    api<Recipe>(`/api/recipes/${encodeURIComponent(id)}`, 'GET', undefined, token)
      .then((value) => {
        if (!active) return;
        setRecipe(value);
        setTitle(value.title);
        setCategory(value.category);
        setPrepTime(value.prep_time);
        setIngredients(value.ingredients);
        setInstructions(value.instructions);
      })
      .catch((cause) => setError(cause instanceof ApiError ? cause.message : 'Resep gagal dimuat.'))
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [cached, id, token]);

  async function submit() {
    if (!recipe) return;
    if ([title, category, prepTime, ingredients, instructions].some((value) => !value.trim())) {
      setError('Semua kolom wajib diisi.');
      return;
    }
    setError(null);
    setSaving(true);
    try {
      const result = await dispatch(runRecipe({
        method: 'PUT',
        path: `/api/recipes/${recipe.id}`,
        body: {
        title: title.trim(),
        category,
        prep_time: prepTime.trim(),
        ingredients: ingredients.trim(),
        instructions: instructions.trim(),
        },
      }));
      if (!runRecipe.fulfilled.match(result)) {
        setError(result.payload || 'Resep gagal diperbarui.');
        return;
      }
      if (!token && (photo || video || removePhoto || removeVideo)) {
        throw new Error('Sesi berakhir. Silakan masuk kembali untuk mengubah media.');
      }
      if (photo && token) await uploadRecipeMedia(recipe.id, 'photo', photo, token);
      else if (removePhoto && token) await removeRecipeMedia(recipe.id, 'photo', token);
      if (video && token) await uploadRecipeMedia(recipe.id, 'video', video, token);
      else if (removeVideo && token) await removeRecipeMedia(recipe.id, 'video', token);
      if (photo || video || removePhoto || removeVideo) await dispatch(runRecipe({ method: 'GET' }));
      router.back();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'File media gagal disiapkan.');
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <ScrollView style={styles.page} contentContainerStyle={styles.pageContent}><Text style={styles.body}>Memuat resep...</Text></ScrollView>;
  }
  if (!recipe) {
    return <ScrollView style={styles.page} contentContainerStyle={styles.pageContent}><ErrorNotice message={error || 'Resep tidak ditemukan.'} /></ScrollView>;
  }

  return (
    <ScrollView style={styles.page} contentContainerStyle={[styles.pageContent, { paddingTop: 16 }]} keyboardShouldPersistTaps="handled">
      <ScreenHeader title="Resep saya" onBack={() => router.back()} />
      <Text style={styles.eyebrow}>KELOLA UNGGAHAN</Text>
      <Text style={styles.heading}>Edit resep</Text>
      <FormField label="Judul masakan" value={title} onChangeText={setTitle} />
      <CategorySelect label="Kategori" value={category} onChange={setCategory} options={RECIPE_CATEGORIES.slice(1)} />
      <FormField label="Durasi memasak" value={prepTime} onChangeText={setPrepTime} />
      <FormField label="Bahan-bahan" value={ingredients} onChangeText={setIngredients} multiline />
      <FormField label="Cara membuat" value={instructions} onChangeText={setInstructions} multiline />
      <RecipeMediaField
        label="Foto masakan (opsional)"
        kind="photo"
        selected={photo}
        existingUrl={recipe.photo_url}
        removeExisting={removePhoto}
        token={token || undefined}
        onSelect={(asset) => {
          setPhoto(asset);
          if (asset) setRemovePhoto(false);
        }}
        onRemoveExisting={() => setRemovePhoto(true)}
        onError={setError}
      />
      <RecipeMediaField
        label="Video cara memasak (opsional)"
        kind="video"
        selected={video}
        existingUrl={recipe.video_url}
        removeExisting={removeVideo}
        token={token || undefined}
        onSelect={(asset) => {
          setVideo(asset);
          if (asset) setRemoveVideo(false);
        }}
        onRemoveExisting={() => setRemoveVideo(true)}
        onError={setError}
      />
      <ErrorNotice message={error} />
      <PrimaryButton title="✓  Simpan perubahan" onPress={submit} loading={saving} />
    </ScrollView>
  );
}
