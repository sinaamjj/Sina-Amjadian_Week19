import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import * as productsApi from "../services/productsApi";

const initialState = {
  items: [],
  status: "idle",
  error: null,
  totalProducts: 0,
  page: 1,
  totalPages: 1,
};

export const fetchProducts = createAsyncThunk(
  "products/fetchProducts",
  async (params, { rejectWithValue }) => {
    try {
      const res = await productsApi.getProducts(params);
      return res.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || "خطا در دریافت محصولات");
    }
  }
);

export const createProduct = createAsyncThunk(
  "products/createProduct",
  async (data, { rejectWithValue }) => {
    try {
      const res = await productsApi.createProduct(data);
      return res.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || "خطا در ایجاد محصول");
    }
  }
);

export const updateProduct = createAsyncThunk(
  "products/updateProduct",
  async ({ id, data }, { rejectWithValue }) => {
    try {
      const res = await productsApi.updateProduct(id, data);
      return res.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || "خطا در ویرایش محصول");
    }
  }
);

export const deleteProduct = createAsyncThunk(
  "products/deleteProduct",
  async (id, { rejectWithValue }) => {
    try {
      await productsApi.deleteProduct(id);
      return id;
    } catch (error) {
      return rejectWithValue(error.response?.data || "خطا در حذف محصول");
    }
  }
);

const normalizeProduct = (raw) => ({
  id: raw.id ?? raw.productId,
  name: raw.name,
  price: Number(raw.price),
  inventory: Number(raw.inventory ?? raw.quantity ?? 0),
});

const productsSlice = createSlice({
  name: "products",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending, (state) => {
        state.status = "loading";
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.status = "succeeded";
        const p = action.payload || {};
        const list = Array.isArray(p) ? p : p.data ?? p.items ?? [];
        state.items = (list || []).map(normalizeProduct);
        state.totalProducts =
          p.totalProducts ?? p.total ?? state.items.length ?? 0;
        state.page = p.page ?? p.currentPage ?? 1;
        state.totalPages = p.totalPages ?? p.pages ?? 1;
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      })

      .addCase(createProduct.fulfilled, (state, action) => {
        state.items.push(normalizeProduct(action.payload));
      })

      .addCase(updateProduct.fulfilled, (state, action) => {
        const item = normalizeProduct(action.payload);
        const index = state.items.findIndex((p) => p.id === item.id);
        if (index !== -1) {
          state.items[index] = item;
        }
      })

      .addCase(deleteProduct.fulfilled, (state, action) => {
        state.items = state.items.filter((p) => p.id !== action.payload);
      });
  },
});

export default productsSlice.reducer;
