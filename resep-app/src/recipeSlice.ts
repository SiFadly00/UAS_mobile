import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import type { Recipe, RecipeDraft } from './api';
import { ApiError, api } from './api';
import { clearToken } from './session';
import { signedOut } from './authSlice';
import type { RootState } from './store';

export type RecipeRequest = {
  method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  path?: string;
  body?: RecipeDraft | FormData;
};

type RecipeState = {
  items: Recipe[];
  loading: boolean;
  error: string | null;
  currentRequestId?: string;
};

const initialState: RecipeState = { items: [], loading: false, error: null };

export const runRecipe = createAsyncThunk<
  Recipe[],
  RecipeRequest,
  { state: RootState; rejectValue: string }
>('recipes/run', async (request, { getState, dispatch, rejectWithValue }) => {
  const token = getState().auth.token;

  try {
    const path = request.path || '/api/recipes';
    if (request.method === 'GET') {
      return await api<Recipe[]>(path, 'GET', undefined, token || undefined);
    }
    if (!token) return rejectWithValue('Silakan masuk untuk melakukan tindakan ini.');

    await api<unknown>(path, request.method, request.body, token);
    return await api<Recipe[]>('/api/recipes', 'GET', undefined, token || undefined);
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      dispatch(signedOut());
      try {
        await clearToken();
      } catch (storageError) {
        console.error('Gagal menghapus token sesi:', storageError);
      }
    }
    return rejectWithValue(error instanceof ApiError ? error.message : 'Terjadi kesalahan saat memuat resep.');
  }
});

const recipeSlice = createSlice({
  name: 'recipes',
  initialState,
  reducers: {},
  extraReducers(builder) {
    builder
      .addCase(signedOut, () => initialState)
      .addCase(runRecipe.pending, (state, action) => {
        state.loading = true;
        state.error = null;
        state.currentRequestId = action.meta.requestId;
      })
      .addCase(runRecipe.fulfilled, (state, action) => {
        if (state.currentRequestId !== action.meta.requestId) return;
        state.items = action.payload;
        state.loading = false;
        state.currentRequestId = undefined;
      })
      .addCase(runRecipe.rejected, (state, action) => {
        if (state.currentRequestId !== action.meta.requestId) return;
        state.loading = false;
        state.error = action.payload || action.error.message || 'Gagal memuat resep.';
        state.currentRequestId = undefined;
      });
  },
});

export default recipeSlice.reducer;
