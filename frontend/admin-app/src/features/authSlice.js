import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import API from "../services/api";

// 1. Thunk xử lý logic Đăng nhập bất đồng bộ
export const loginUser = createAsyncThunk(
  "auth/loginUser",
  async (credentials, thunkAPI) => {
    try {
      // Gửi email, password lên backend thông qua axios instance đã cấu hình cookie
      const response = await API.post("/auth/login", credentials);
      return response.data; // Trả về dạng: { message: "...", user: { id, name, role } }
    } catch (error) {
      // Bóc tách thông báo lỗi từ backend trả về nếu login thất bại
      const message =
        error.response?.data?.message ||
        "Đăng nhập thất bại. Vui lòng thử lại!";
      return thunkAPI.rejectWithValue(message);
    }
  },
);
// Register
export const registerUser = createAsyncThunk(
  "auth/registerUser",
  async (userData, thunkAPI) => {
    try {
      const response = await API.post("/auth/register", userData);
      return response.data; // Trả về { message, user: { id, name, role } }
    } catch (error) {
      const message =
        error.response?.data?.message || "Đăng ký thất bại. Vui lòng thử lại!";
      return thunkAPI.rejectWithValue(message);
    }
  },
);

// 2. Khởi tạo trạng thái ban đầu cho Auth
const initialState = {
  // Đọc lại thông tin user cũ từ localStorage (nếu có) để giữ trạng thái đăng nhập khi F5 trang
  user: JSON.parse(localStorage.getItem("user")) || null,
  loading: false,
  error: null,
};

// 3. Tạo Slice quản lý trạng thái Auth
const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    // Logic Đăng xuất đơn giản ở Frontend
    logout: (state) => {
      state.user = null;
      state.error = null;
      localStorage.removeItem("user"); // Xóa thông tin giao diện
      // Lưu ý: Nếu backend có route logout để xóa cookie, ta sẽ viết một thunk riêng sau.
    },
    // Hàm xóa nhanh thông báo lỗi cũ khi chuyển trang
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // các case xử lý Đăng ký:
      .addCase(registerUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
        state.error = null;
        localStorage.setItem("user", JSON.stringify(action.payload.user));
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        state.user = null;
      })
      // case Login
      // Khi đang xử lý request gửi lên
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      // Khi đăng nhập THÀNH CÔNG
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user; // Lưu thông tin user vào Redux State
        state.error = null;

        // Lưu thông tin không nhạy cảm (tên, quyền) vào localStorage để phục vụ hiển thị
        localStorage.setItem("user", JSON.stringify(action.payload.user));
      })
      // Khi đăng nhập THẤT BẠI
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload; // Lưu thông báo lỗi để hiển thị lên UI
        state.user = null;
      });
  },
});

export const { logout, clearError } = authSlice.actions;
export default authSlice.reducer;
