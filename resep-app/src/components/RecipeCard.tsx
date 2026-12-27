import { Pressable, Text, View } from 'react-native';
import { COLORS } from '../styles/tokens';
import type { Recipe } from '../api';
import { foodImage } from '../foodImages';
import { useAppSelector } from '../store';
import { RecipePhoto } from './RecipeMediaPreview';
import { styles } from '../ui';

function FavoriteButton({ recipe, onPress }: { recipe: Recipe; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={recipe.is_favorite ? 'Hapus dari favorit' : 'Tambahkan ke favorit'}
      hitSlop={8}
      onPress={(event) => {
        event.stopPropagation();
        onPress();
      }}
      style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: COLORS.surface, alignItems: 'center', justifyContent: 'center' }}
    >
      <Text style={{ color: COLORS.favorite, fontSize: 19, lineHeight: 22 }}>{recipe.is_favorite ? '♥' : '♡'}</Text>
    </Pressable>
  );
}

export function RecipeCard({
  recipe,
  onPress,
  onToggleFavorite,
  variant = 'list',
  showFavorite = true,
}: {
  recipe: Recipe;
  onPress: () => void;
  onToggleFavorite: () => void;
  variant?: 'list' | 'grid' | 'featured';
  showFavorite?: boolean;
}) {
  const token = useAppSelector((state) => state.auth.token);
  const isList = variant === 'list';
  const isFeatured = variant === 'featured';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Buka resep ${recipe.title}, kategori ${recipe.category}`}
      onPress={onPress}
      style={({ pressed }) => [styles.card, isList && styles.recipeRow, pressed && { opacity: 0.88 }]}
    >
      <View style={isList
        ? { width: 72, height: 72, borderRadius: 9, overflow: 'hidden', backgroundColor: COLORS.accentSoft, alignItems: 'center', justifyContent: 'center' }
        : { height: isFeatured ? 168 : 112, overflow: 'hidden', backgroundColor: COLORS.accentSoft }}>
        <RecipePhoto
          uri={recipe.photo_url}
          token={token || undefined}
          fallback={foodImage(recipe)}
          style={{ width: '100%', height: '100%', position: 'absolute' }}
        />
        {!isList && (
          <View style={{ flex: 1, justifyContent: 'space-between', padding: 10, backgroundColor: isFeatured ? 'rgba(32,22,12,0.12)' : 'transparent' }}>
            {showFavorite && <View style={styles.spread}>
              <View />
              <FavoriteButton recipe={recipe} onPress={onToggleFavorite} />
            </View>}
            {isFeatured && <Text style={{ alignSelf: 'flex-start', color: '#FFFCF6', fontSize: 10, backgroundColor: 'rgba(32,22,12,0.55)', borderRadius: 999, paddingHorizontal: 8, paddingVertical: 5 }}>◷ {recipe.prep_time}</Text>}
          </View>
        )}
      </View>

      <View style={isList ? { flex: 1, minWidth: 0, gap: 3 } : { padding: 11, gap: 5 }}>
        <View style={styles.spread}>
          <Text numberOfLines={1} style={[styles.title, isList && { fontSize: 15 }, !isFeatured && !isList && { fontSize: 16 }, isFeatured && { fontSize: 19 }]}>
            {recipe.title}
          </Text>
          {isList && showFavorite && <FavoriteButton recipe={recipe} onPress={onToggleFavorite} />}
          {!isFeatured && !isList && <Text style={{ color: COLORS.muted, fontSize: 10 }}>›</Text>}
        </View>
        {isList ? (
          <Text numberOfLines={1} style={styles.caption}>{recipe.prep_time} · {recipe.category}</Text>
        ) : (
          <Text numberOfLines={2} style={styles.caption}>{recipe.ingredients}</Text>
        )}
      </View>
    </Pressable>
  );
}
