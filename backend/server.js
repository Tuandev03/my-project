// server.js
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const cookieParser = require("cookie-parser");
require("dotenv").config();

const app = express();

// ==================== MIDDLEWARE ====================

// 1. Cấu hình CORS chuẩn (Chỉ giữ lại 1 cái có credentials)
app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true, // BẮT BUỘC: Cho phép nhận và gửi cookie qua lại
  }),
);

// 2. Đọc dữ liệu JSON gửi lên
app.use(express.json());

// 3. Kích hoạt cookieParser để NodeJS có thể đọc được cookie từ Frontend gửi lên
app.use(cookieParser());

// ==================== KẾT NỐI MONGODB ====================
mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => console.log("Đã kết nối thành công tới MongoDB"))
  .catch((err) => console.error("Lỗi kết nối MongoDB:", err));

// ==================== ROUTES ====================
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/products", require("./routes/productRoutes"));
app.use("/api/orders", require("./routes/orderRoutes"));
app.use("/api/customers", require("./routes/customerRoutes"));

// ==================== KHỞI CHẠY SERVER ====================
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server đang chạy tại port ${PORT}`);
});
