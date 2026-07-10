// src/features/orderSlice.js
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

const API_URL = "http://localhost:5000/api/orders";

// 1. Action: Lấy danh sách toàn bộ đơn hàng
export const fetchOrders = createAsyncThunk(
  "orders/fetchOrders",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get(API_URL);
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Không thể tải danh sách đơn hàng",
      );
    }
  },
);

// 2. Action: Tạo đơn hàng mới
export const createOrder = createAsyncThunk(
  "orders/createOrder",
  async (orderData, { rejectWithValue }) => {
    try {
      const response = await axios.post(API_URL, orderData);
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Không thể tạo đơn hàng mới",
      );
    }
  },
);

// 3. Action: Sửa đổi thông tin chi tiết đơn hàng (Đã sửa URL đồng bộ dứt điểm 404)
export const updateOrderDetails = createAsyncThunk(
  "orders/updateOrderDetails",
  async ({ orderId, orderData }, { rejectWithValue }) => {
    try {
      const response = await axios.put(`${API_URL}/${orderId}`, orderData);
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Không thể cập nhật thông tin đơn",
      );
    }
  },
);

// 4. Action: Xóa hẳn đơn hàng khỏi hệ thống
export const deleteOrder = createAsyncThunk(
  "orders/deleteOrder",
  async (orderId, { rejectWithValue }) => {
    try {
      const response = await axios.delete(`${API_URL}/${orderId}`);
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Không thể xóa đơn hàng",
      );
    }
  },
);

const orderSlice = createSlice({
  name: "orders",
  initialState: {
    items: [],
    loading: false,
    error: null,
  },
  reducers: {
    clearOrderError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch Orders
      .addCase(fetchOrders.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchOrders.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchOrders.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Create Order
      .addCase(createOrder.fulfilled, (state, action) => {
        state.items.unshift(action.payload);
      })
      // Update Order Details
      .addCase(updateOrderDetails.fulfilled, (state, action) => {
        state.loading = false;
        // Tìm đơn hàng vừa sửa trong danh sách State hiện tại
        const index = state.items.findIndex(
          (item) => item._id === action.payload._id,
        );
        if (index !== -1) {
          // ✨ Ghi đè toàn bộ dữ liệu mới (đã có totalAmount mới từ Backend) vào Redux
          state.items[index] = action.payload;
        }
      })
      // Delete Order
      .addCase(deleteOrder.fulfilled, (state, action) => {
        state.items = state.items.filter(
          (item) => item._id !== action.payload.orderId,
        );
      });
  },
});

export const { clearOrderError } = orderSlice.actions;
export default orderSlice.reducer;
