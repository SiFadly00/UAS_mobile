import { useCallback, useEffect, useMemo, useRef } from 'react';
import {
  FlatList,
  Pressable,
  RefreshControl,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';
import type { ElementRef } from 'react';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { RecipeCard } from '../../../src/components/RecipeCard';
import { HOME_CATEGORIES, useRecipeSearch } from '../../../src/hooks/useRecipeSearch';
import { useAppDispatch, useAppSelector } from '../../../src/store';
import { runRecipe } from '../../../src/recipeSlice';
import { COLORS } from '../../../src/styles/tokens';
import { BrandMark, CategoryChips, ErrorNotice, styles } from '../../../src/ui';

export default function HomeScreen() {
  const dispatch = useAppDispatch();
  const { width } = useWindowDimensions();
  const inputRef = useRef<ElementRef<typeof TextInput>>(null);
  const { items, loading, error } = useAppSelector((state) => state.recipes);
  const user = useAppSelector((state) => state.auth.user);
  const token = useAppSelector((state) => state.auth.token);
  const canFavorite = Boolean(token);
  const {
    query,
    setQuery,
    selectedCategory,
    setSelectedCategory,
    filteredRecipes,
    resultCount,
  } = useRecipeSearch(items);

  const featuredRecipe = filteredRecipes[0];
  const suggestions = useMemo(() => filteredRecipes.slice(1), [filteredRecipes]);
  const cardWidth = Math.max(142, Math.min(205, (Math.min(width, 520) - 56) / 2));
  const loadRecipes = useCallback(() => {
    void dispatch(runRecipe({ method: 'GET' }));
  }, [dispatch]);

  useEffect(() => {
    loadRecipes();
  }, [loadRecipes]);

  const openRecipe = (id: number) => router.push({ pathname: '/(private)/detail/[id]', params: { id: String(id) } });
  const toggleFavorite = (id: number) => {
    void dispatch(runRecipe({ method: 'PATCH', path: `/api/recipes/${id}/favorite` }));
  };

  const header = (
    <View style={{ gap: 18, paddingBottom: 18 }}>
      <View style={styles.spread}>
        <BrandMark />
        <View style={{ paddingHorizontal: 10, paddingVertical: 6, backgroundColor: COLORS.accentSoft, borderRadius: 999 }}>
          <Text style={styles.eyebrow}>DAPUR HARIAN</Text>
        </View>
      </View>
      <View style={{ gap: 4 }}>
        <Text style={styles.eyebrow}>HARI INI DI DAPUR</Text>
        <Text style={[styles.heading, { fontSize: 28 }]}>Mau masak apa?</Text>
        <Text style={styles.subtitle}>Temukan resep untuk setiap suasana, {user?.name?.split(' ')[0] || 'Kawan'}.</Text>
      </View>
      <View style={{ justifyContent: 'center' }}>
        <Ionicons name="search-outline" size={16} color={COLORS.muted} style={{ position: 'absolute', left: 12, zIndex: 1 }} />
        <TextInput
          ref={inputRef}
          value={query}
          onChangeText={setQuery}
          placeholder="Cari resep atau bahan..."
          placeholderTextColor={COLORS.muted}
          returnKeyType="search"
          accessibilityLabel="Cari resep"
          style={[styles.input, { paddingLeft: 36, paddingRight: 42, borderRadius: 999 }]}
        />
        {query.length > 0 && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Hapus pencarian"
            onPress={() => {
              setQuery('');
              inputRef.current?.focus();
            }}
            style={{ position: 'absolute', right: 9, padding: 8 }}
          >
            <Ionicons name="close-circle" size={18} color={COLORS.muted} />
          </Pressable>
        )}
      </View>
      <Text style={styles.caption}>Untuk mencari beberapa bahan, pisahkan dengan koma. Resep dengan bahan terbanyak akan muncul lebih dulu.</Text>
      <CategoryChips
        horizontal
        selected={selectedCategory}
        onSelect={setSelectedCategory}
        categories={HOME_CATEGORIES}
      />
      <ErrorNotice message={error} />

      {featuredRecipe ? (
        <View style={{ gap: 10 }}>
          <View style={styles.spread}>
            <Text style={styles.title}>Pilihan hari ini</Text>
            <Text style={styles.eyebrow}>01  /  PILIHAN</Text>
          </View>
          <RecipeCard
            recipe={featuredRecipe}
            variant="featured"
            onPress={() => openRecipe(featuredRecipe.id)}
            onToggleFavorite={() => toggleFavorite(featuredRecipe.id)}
            showFavorite={canFavorite}
          />
        </View>
      ) : null}
      <View style={[styles.spread, { paddingTop: 2 }]}>
        <Text style={styles.title}>Coba juga</Text>
        <Text style={styles.eyebrow}>BANK RESEP</Text>
      </View>
      {featuredRecipe && suggestions.length === 0 && (
        <Text style={styles.caption}>Koleksi resep lainnya akan tampil di sini.</Text>
      )}
      <Text style={[styles.caption, { marginTop: -8 }]}>{resultCount} resep tersedia</Text>
    </View>
  );

  return (
    <FlatList
      style={styles.page}
      contentContainerStyle={[styles.pageContent, { paddingTop: 18, paddingBottom: 28 }]}
      data={suggestions}
      numColumns={2}
      columnWrapperStyle={{ gap: 12 }}
      keyExtractor={(item) => String(item.id)}
      ListHeaderComponent={header}
      renderItem={({ item }) => (
        <View style={{ width: cardWidth, marginBottom: 12 }}>
          <RecipeCard
            recipe={item}
            variant="grid"
            onPress={() => openRecipe(item.id)}
            onToggleFavorite={() => toggleFavorite(item.id)}
            showFavorite={canFavorite}
          />
        </View>
      )}
      ListEmptyComponent={featuredRecipe ? undefined : (
        <View style={styles.empty}>
          <Text style={{ fontSize: 38 }}>🍲</Text>
          <Text style={[styles.title, { textAlign: 'center' }]}>{query ? 'Resep belum ditemukan' : 'Belum ada resep tersedia'}</Text>
          <Text style={[styles.caption, { textAlign: 'center' }]}>{query ? 'Coba kata kunci atau bahan yang lain.' : 'Resep yang dibagikan pengguna akan tampil di sini.'}</Text>
          {canFavorite && !query && <Pressable accessibilityRole="button" onPress={() => router.push('/(private)/create')} style={[styles.button, styles.buttonPrimary, { marginTop: 8 }]}>
            <Text style={styles.buttonText}>+  Tambah resep</Text>
          </Pressable>}
        </View>
      )}
      refreshControl={<RefreshControl refreshing={loading} onRefresh={loadRecipes} tintColor={COLORS.accent} />}
      showsVerticalScrollIndicator={false}
    />
  );
}
