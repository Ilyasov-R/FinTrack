import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { api, getErrorMessage } from '../api/client';
import { currentMonth, monthRange } from '../utils/format';
import type { CategoryStat, MonthStat, Summary } from '../types';

interface StatsState {
  month: string; // YYYY-MM — выбранный месяц на дашборде
  summary: Summary;
  expenseByCategory: CategoryStat[];
  monthly: MonthStat[];
  loading: boolean;
  error: string | null;
}

const initialState: StatsState = {
  month: currentMonth(),
  summary: { income: 0, expense: 0, balance: 0 },
  expenseByCategory: [],
  monthly: [],
  loading: false,
  error: null,
};

interface StatsPayload {
  summary: Summary;
  expenseByCategory: CategoryStat[];
  monthly: MonthStat[];
}

export const fetchStats = createAsyncThunk<StatsPayload, string, { rejectValue: string }>(
  'stats/fetch',
  async (month, { rejectWithValue }) => {
    const params = monthRange(month);
    try {
      // три независимых запроса — выполняем параллельно
      const [summary, byCategory, monthly] = await Promise.all([
        api.get<Summary>('/stats/summary', { params }),
        api.get<CategoryStat[]>('/stats/by-category', { params: { ...params, type: 'expense' } }),
        api.get<MonthStat[]>('/stats/monthly'),
      ]);
      return {
        summary: summary.data,
        expenseByCategory: byCategory.data,
        monthly: monthly.data,
      };
    } catch (e) {
      return rejectWithValue(getErrorMessage(e));
    }
  }
);

const statsSlice = createSlice({
  name: 'stats',
  initialState,
  reducers: {
    setMonth(state, action: PayloadAction<string>) {
      state.month = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchStats.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchStats.fulfilled, (state, action) => {
        state.loading = false;
        state.summary = action.payload.summary;
        state.expenseByCategory = action.payload.expenseByCategory;
        state.monthly = action.payload.monthly;
      })
      .addCase(fetchStats.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Ошибка загрузки статистики';
      });
  },
});

export const { setMonth } = statsSlice.actions;
export default statsSlice.reducer;
