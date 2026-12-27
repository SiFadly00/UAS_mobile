import { useEffect, useMemo, useState } from 'react';
import type { Recipe } from '../api';

export const RECIPE_CATEGORIES = ['Semua', 'Sarapan', 'Makan Siang', 'Makan Malam', 'Camilan', 'Minuman'] as const;
export const HOME_CATEGORIES = ['Semua', 'Makanan', 'Minuman', 'Cemilan', 'Sambal'] as const;

export function useRecipeSearch(recipes: Recipe[]) {
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('Semua');
  const [debouncedQuery, setDebouncedQuery] = useState('');

  useEffect(() => {
    const timeout = setTimeout(() => setDebouncedQuery(query.trim().toLowerCase()), 350);
    return () => clearTimeout(timeout);
  }, [query]);

  const filteredRecipes = useMemo(() => {
    const keywords = [...new Set(debouncedQuery.split(/[,;\n]+/).map((value) => value.trim()).filter(Boolean))];
    const matches = recipes.filter((recipe) => {
      const ingredientText = recipe.ingredients.toLowerCase();
      const matchesQuery = keywords.length === 0 || (keywords.length === 1
        ? recipe.title.toLowerCase().includes(keywords[0]) || ingredientText.includes(keywords[0])
        : keywords.some((keyword) => ingredientText.includes(keyword)));
      const category = recipe.category.toLowerCase();
      const searchable = `${recipe.title} ${recipe.ingredients}`.toLowerCase();
      const matchesCategory = selectedCategory === 'Semua'
        || (selectedCategory === 'Makanan' && !['minuman', 'camilan', 'cemilan'].includes(category))
        || (selectedCategory === 'Cemilan' && ['camilan', 'cemilan'].includes(category))
        || (selectedCategory === 'Sambal' && (category.includes('sambal') || searchable.includes('sambal')))
        || recipe.category === selectedCategory;
      return matchesQuery && matchesCategory;
    });

    if (keywords.length < 2) return matches;
    const matchCount = (recipe: Recipe) => {
      const ingredients = recipe.ingredients.toLowerCase();
      return keywords.filter((keyword) => ingredients.includes(keyword)).length;
    };
    return matches.sort((first, second) => matchCount(second) - matchCount(first));
  }, [recipes, debouncedQuery, selectedCategory]);

  return { query, setQuery, selectedCategory, setSelectedCategory, filteredRecipes, resultCount: filteredRecipes.length };
}
