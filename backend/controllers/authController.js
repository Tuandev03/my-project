const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// ĐĂNG KÝ
exports.register = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    let user = await User.findOne({ email });
    if (user) return res.status(400).json({ message: 'Email đã tồn tại' });

    // Mã hóa mật khẩu
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    user = new User({ name, email, password: hashedPassword, role });
    await user.save();

    res.status(201).json({ message: 'Đăng ký tài khoản thành công!' });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server', error: error.message });
  }
};

// ĐĂNG NHẬP
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: 'Tài khoản không chính xác' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: 'Mật khẩu không chính xác' });

    // 1. Tạo JWT Token (Nên tăng thời hạn lên đồng bộ với Cookie, ví dụ: 7 ngày)
    const token = jwt.sign(
      { id: user._id, role: user.role }, 
      process.env.JWT_SECRET, 
      { expiresIn: '7d' }
    );

    // 2. Gửi token vào HttpOnly Cookie bảo mật
    res.cookie('token', token, {
      httpOnly: true,                 // Chặn JavaScript đọc token (Chống XSS hoàn hảo)
      secure: false,                  // Để false khi chạy localhost (Khi nào lên production có HTTPS thì bật true)
      sameSite: 'lax',                // Cấu hình phù hợp cho môi trường dev kết nối giữa port 5173 và 5000
      maxAge: 7 * 24 * 60 * 60 * 1000 // Hết hạn sau 7 ngày (Tính bằng mili-giây)
    });

    // 3. Trả về thông tin user (Không chứa token trong phần JSON này nữa)
    res.json({
      message: 'Đăng nhập thành công',
      user: { 
        id: user._id, 
        name: user.name, 
        email: user.email, 
        role: user.role 
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server' });
  }
};