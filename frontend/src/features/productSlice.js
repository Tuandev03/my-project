// src/features/productSlice.js
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

// 1. Thunk: Lấy danh sách sản phẩm từ Backend
export const fetchProducts = createAsyncThunk(
  "products/fetchProducts",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get("/api/products");
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Không thể tải danh sách sản phẩm"
      );
    }
  }
);

// 2. Thunk: Thêm sản phẩm mới
export const createProduct = createAsyncThunk(
  "products/createProduct",
  async (productData, { rejectWithValue }) => {
    try {
      const response = await axios.post("/api/products", productData);
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Không thể thêm sản phẩm mới"
      );
    }
  }
);

// 3. Thunk: Cập nhật / Sửa sản phẩm
export const updateProduct = createAsyncThunk(
  "products/updateProduct",
  async ({ id, productData }, { rejectWithValue }) => {
    try {
      const response = await axios.put(`/api/products/${id}`, productData);
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Không thể cập nhật sản phẩm"
      );
    }
  }
);

// 4. Thunk: Xóa sản phẩm
export const deleteProduct = createAsyncThunk(
  "products/deleteProduct",
  async (id, { rejectWithValue }) => {
    try {
      await axios.delete(`/api/products/${id}`);
      return id;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Không thể xóa sản phẩm"
      );
    }
  }
);

const productSlice = createSlice({
  name: "products",
  initialState: {
    items: [], // Luôn luôn đảm bảo khởi tạo là 1 mảng rỗng
    loading: false,
    error: null,
  },
  reducers: {
    clearProductError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // ==========================================
      // FETCH PRODUCTS (LẤY DANH SÁCH)
      // ==========================================
      .addCase(fetchProducts.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.loading = false;
        // Đảm bảo dữ liệu gán vào items bắt buộc phải là mảng
        state.items = Array.isArray(action.payload) ? action.payload : [];
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // ==========================================
      // CREATE PRODUCT (THÊM MỚI)
      // ==========================================
      .addCase(createProduct.fulfilled, (state, action) => {
        // Bóc tách phòng thủ: Nếu Backend trả về { product: {...} } hoặc { data: {...} }
        const newProduct = action.payload?.product || action.payload?.data || action.payload;
        
        // Đảm bảo state.items hiện tại đang là mảng trước khi dùng unshift
        if (Array.isArray(state.items)) {
          state.items.unshift(newProduct);
        } else {
          state.items = [newProduct];
        }
      })

      // ==========================================
      // UPDATE PRODUCT (CẬP NHẬT / SỬA)
      // ==========================================
      .addCase(updateProduct.fulfilled, (state, action) => {
        // Tương tự, bóc tách lấy đúng Object chứa thông tin áo dài đã sửa
        const updatedProduct = action.payload?.product || action.payload?.data || action.payload;
        
        if (Array.isArray(state.items)) {
          const index = state.items.findIndex(
            (item) => item._id === updatedProduct?._id
          );
          if (index !== -1) {
            state.items[index] = updatedProduct;
          }
        }
      })

      // ==========================================
      // DELETE PRODUCT (XÓA)
      // ==========================================
      .addCase(deleteProduct.fulfilled, (state, action) => {
        if (Array.isArray(state.items)) {
          state.items = state.items.filter((item) => item._id !== action.payload);
        }
      });
  },
});

export const { clearProductError } = productSlice.actions;
export default productSlice.reducer;