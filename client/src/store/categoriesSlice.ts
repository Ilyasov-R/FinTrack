import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { api, getErrorMessage } from '../api/client';
import type { Category, TxType } from '../types';

interface CategoriesState {
  items: Category[];
  error: string | null;
}

const initialState: CategoriesState = { items: [], error: null };

export const fetchCategories = createAsyncThunk('categories/fetch', async () => {
  const { data } = await api.get<Category[]>('/categories');
  return data;
});

export const addCategory = createAsyncThunk<
  Category,
  { name: string; type: TxType },
  { rejectValue: string }
>('categories/add', async (body, { rejectWithValue }) => {
  try {
    const { data } = await api.post<Category>('/categories', body);
    return data;
  } catch (e) {
    return rejectWithValue(getErrorMessage(e));
  }
});

export const removeCategory = createAsyncThunk<number, number, { rejectValue: string }>(
  'categories/remove',
  async (id, { rejectWithValue }) => {
    try {
      await api.delete(`/categories/${id}`);
      return id;
    } catch (e) {
      return rejectWithValue(getErrorMessage(e));
    }
  }
);

const categoriesSlice = createSlice({
  name: 'categories',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchCategories.fulfilled, (state, action) => {
        state.items = action.payload;
      })
      .addCase(addCategory.fulfilled, (state, action) => {
        state.items.push(action.payload);
        state.error = null;
      })
      .addCase(addCategory.rejected, (state, action) => {
        state.error = action.payload ?? 'Ошибка';
      })
      .addCase(removeCategory.fulfilled, (state, action) => {
        state.items = state.items.filter((c) => c.id !== action.payload);
        state.error = null;
      })
      .addCase(removeCategory.rejected, (state, action) => {
        state.error = action.payload ?? 'Ошибка';
      });
  },
});

export default categoriesSlice.reducer;
