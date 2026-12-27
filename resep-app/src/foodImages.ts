import type { ImageSourcePropType } from 'react-native';
import type { Recipe } from './api';

const foodImages: ImageSourcePropType[] = [
  require('../assets/images/food-grill.jpg'),
  require('../assets/images/food-bowl.jpg'),
  require('../assets/images/food-pizza.jpg'),
  require('../assets/images/food-salad.jpg'),
];

export function foodImage(recipe: Pick<Recipe, 'id'>): ImageSourcePropType {
  return foodImages[Math.abs(recipe.id) % foodImages.length];
}
