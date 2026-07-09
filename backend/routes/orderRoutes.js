// backend/routes/orderRoutes.js
const express = require("express");
const router = express.Router();
const {
  createOrder,
  getAllOrders,
  updateOrderStatus, // Hàm xử lý cập nhật chung thông tin và trạng thái
  deleteOrder,
  getDashboardStats,
} = require("../controllers/orderController");

// 1. Tuyến đường tạo đơn hàng
router.post("/", createOrder);

// 2. Tuyến đường lấy toàn bộ đơn hàng
router.get("/", getAllOrders);

// 3. Tuyến đường cập nhật thông tin đơn hàng (Bỏ /status ở đuôi để gom luồng dữ liệu)
router.put("/:orderId", updateOrderStatus);

// 4. Tuyến đường xóa đơn hàng theo ID
router.delete("/:orderId", deleteOrder);
// 5
router.get("/dashboard/stats", getDashboardStats);
module.exports = router;
