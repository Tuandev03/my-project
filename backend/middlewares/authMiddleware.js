// backend/middlewares/authMiddleware.js
const jwt = require('jsonwebtoken');

// Middleware chung để xác thực người dùng đã đăng nhập chưa
exports.verifyToken = (req, res, next) => {
  // Đọc token từ cookie (đã được cookie-parser giải mã)
  const token = req.cookies.token;

  if (!token) {
    return res.status(401).json({ message: "Bạn chưa đăng nhập! Không tìm thấy token." });
  }

  try {
    // Xác thực token bằng mã bí mật JWT_SECRET
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // Gán thông tin đã giải mã (id, role) vào req để các hàm sau sử dụng
    next(); // Cho phép đi tiếp vào Controller
  } catch (error) {
    return res.status(401).json({ message: "Token không hợp lệ hoặc đã hết hạn." });
  }
};

// Middleware nâng cao: Chỉ cho phép tài khoản Admin đi qua
exports.isAdmin = (req, res, next) => {
  // Hàm này luôn được chạy sau hàm verifyToken, nên req.user đã có dữ liệu
  if (req.user && req.user.role === 'admin') {
    next(); // Đúng là Admin, cho phép Thêm/Sửa/Xóa sản phẩm
  } else {
    return res.status(403).json({ message: "Quyền truy cập bị từ chối. Bạn không phải là Admin!" });
  }
};