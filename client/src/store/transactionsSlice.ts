import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { api, getErrorMessage } from '../api/client';
import type { RootState } from './index';
import type { Transaction, TransactionFilters, TransactionInput } from '../types';

const PAGE_SIZE = 8;

interface TransactionsState {
  items: Transaction[];
  total: number;
  page: number;
  pages: number;
  filters: TransactionFilters;
  loading: boolean;
  error: string | null;
}

export const emptyFilters: TransactionFilters = {
  type: '',
  categoryId: null,
  from: '',
  to: '',
  search: '',
};

const initialState: TransactionsState = {
  items: [],
  total: 0,
  page: 1,
  pages: 1,
  filters: emptyFilters,
  loading: false,
  error: null,
};

interface ListResponse {
  items: Transaction[];
  total: number;
  page: number;
  pages: number;
}

// Берёт фильтры и страницу прямо из стора — компонентам не надо их передавать
export const fetchTransactions = createAsyncThunk<ListResponse, void, { state: RootState; rejectValue: string }>(
  'transactions/fetch',
  async (_, { getState, rejectWithValue }) => {
    const { filters, page } = getState().transactions;
    try {
      const { data } = await api.get<ListResponse>('/transactions', {
        params: {
          page,
          limit: PAGE_SIZE,
          type: filters.type || undefined,
          categoryId: filters.categoryId || undefined,
          from: filters.from || undefined,
          to: filters.to || undefined,
          search: filters.search || undefined,
        },
      });
      return data;
    } catch (e) {
      return rejectWithValue(getErrorMessage(e));
    }
  }
);

export const createTransaction = createAsyncThunk<Transaction, TransactionInput, { rejectValue: string }>(
  'transactions/create',
  async (body, { rejectWithValue }) => {
    try {
      const { data } = await api.post<Transaction>('/transactions', body);
      return data;
    } catch (e) {
      return rejectWithValue(getErrorMessage(e));
    }
  }
);

export const updateTransaction = createAsyncThunk<
  Transaction,
  { id: number; body: TransactionInput },
  { rejectValue: string }
>('transactions/update', async ({ id, body }, { rejectWithValue }) => {
  try {
    const { data } = await api.put<Transaction>(`/transactions/${id}`, body);
    return data;
  } catch (e) {
    return rejectWithValue(getErrorMessage(e));
  }
});

export const deleteTransaction = createAsyncThunk<number, number, { rejectValue: string }>(
  'transactions/delete',
  async (id, { rejectWithValue }) => {
    try {
      await api.delete(`/transactions/${id}`);
      return id;
    } catch (e) {
      return rejectWithValue(getErrorMessage(e));
    }
  }
);

const transactionsSlice = createSlice({
  name: 'transactions',
  initialState,
  reducers: {
    setFilters(state, action: PayloadAction<TransactionFilters>) {
      state.filters = action.payload;
      state.page = 1; // при смене фильтров всегда возвращаемся на первую страницу
    },
    resetFilters(state) {
      state.filters = emptyFilters;
      state.page = 1;
    },
    setPage(state, action: PayloadAction<number>) {
      state.page = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchTransactions.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchTransactions.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload.items;
        state.total = action.payload.total;
        state.pages = action.payload.pages;
        // если удалили последнюю запись на странице — страница могла «исчезнуть»
        if (state.page > action.payload.pages) state.page = action.payload.pages;
      })
      .addCase(fetchTransactions.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Ошибка загрузки';
      });
  },
});

export const { setFilters, resetFilters, setPage } = transactionsSlice.actions;
export default transactionsSlice.reducer;
