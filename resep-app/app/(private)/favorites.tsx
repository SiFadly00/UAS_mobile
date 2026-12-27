import { FlatList, Text, View } from 'react-native';
import { router } from 'expo-router';
import { RecipeCard } from '../../src/components/RecipeCard';
import { HOME_CATEGORIES, useRecipeSearch } from '../../src/hooks/useRecipeSearch';
import { runRecipe } from '../../src/recipeSlice';
import { useAppDispatch, useAppSelector } from '../../src/store';
import { CategoryChips, ErrorNotice, ScreenHeader, styles } from '../../src/ui';

export default function FavoritesScreen() {
  const dispatch = useAppDispatch();
  const allItems = useAppSelector((state) => state.recipes.items);
  const error = useAppSelector((state) => state.recipes.error);
  const favorites = allItems.filter((recipe) => recipe.is_favorite);
  const { selectedCategory, setSelectedCategory, filteredRecipes } = useRecipeSearch(favorites);

  return (
    <FlatList
      style={styles.page}
      contentContainerStyle={[styles.pageContent, { paddingTop: 16 }]}
      data={filteredRecipes}
      keyExtractor={(item) => String(item.id)}
      ItemSeparatorComponent={() => <View style={{ height: 9 }} />}
      ListHeaderComponent={
        <View style={{ gap: 16, paddingBottom: 8 }}>
          <ScreenHeader title="Profil" onBack={() => router.back()} />
          <View style={{ backgroundColor: '#F3E5C8', borderRadius: 14, padding: 14, gap: 5 }}>
            <Text style={styles.eyebrow}>KOLEKSI PRIBADI</Text>
            <Text style={[styles.heading, { fontSize: 24 }]}>Resep disukai</Text>
            <Text style={styles.subtitle}>Temukan lagi resep yang kamu simpan.</Text>
          </View>
          <CategoryChips
            horizontal
            selected={selectedCategory}
            onSelect={setSelectedCategory}
            categories={HOME_CATEGORIES}
          />
          <Text style={styles.title}>Semua resep</Text>
          <ErrorNotice message={error} />
        </View>
      }
      renderItem={({ item }) => (
        <RecipeCard
          recipe={item}
          variant="list"
          onPress={() => router.push({ pathname: '/(private)/detail/[id]', params: { id: String(item.id) } })}
          onToggleFavorite={() => void dispatch(runRecipe({ method: 'PATCH', path: `/api/recipes/${item.id}/favorite` }))}
        />
      )}
      ListEmptyComponent={
        <View style={styles.empty}>
          <Text style={{ fontSize: 36 }}>♡</Text>
          <Text style={[styles.title, { textAlign: 'center' }]}>Belum ada resep favorit</Text>
          <Text style={[styles.caption, { textAlign: 'center' }]}>Simpan resep dengan menekan ikon hati, nanti resepnya ada di sini.</Text>
        </View>
      }
      showsVerticalScrollIndicator={false}
    />
  );
}
