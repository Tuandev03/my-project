const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// ĐĂNG KÝ
exports.register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // 1. Kiểm tra tài khoản đã tồn tại chưa
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: "Email này đã được sử dụng!" });
    }

    // 2. Mã hóa mật khẩu (Nếu trong Model User chưa cấu hình pre-save hash)
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // 3. Tạo user mới (Mặc định role là 'customer', tài khoản đầu tiên bạn có thể sửa tay trong DB thành 'admin')
    const newUser = await User.create({
      name,
      email,
      password: hashedPassword,
      role: "customer",
    });

    // 4. Tạo luôn mã JWT Token để tự động đăng nhập ngay sau khi đăng ký thành công
    const token = jwt.sign(
      { id: newUser._id, role: newUser.role },
      process.env.JWT_SECRET,
      { expiresIn: "7d" },
    );

    // 5. Nạp Token vào HttpOnly Cookie giống hệt bên Login
    res.cookie("token", token, {
      httpOnly: true,
      secure: false, // false ở localhost
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    // 6. Trả về thông tin user thành công
    res.status(201).json({
      message: "Đăng ký tài khoản thành công!",
      user: {
        id: newUser._id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
      },
    });
  } catch (error) {
    res.status(500).json({ message: "Lỗi server khi đăng ký" });
  }
};

// ĐĂNG NHẬP
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user)
      return res.status(400).json({ message: "Tài khoản không chính xác" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch)
      return res.status(400).json({ message: "Mật khẩu không chính xác" });

    // 1. Tạo JWT Token (Nên tăng thời hạn lên đồng bộ với Cookie, ví dụ: 7 ngày)
    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "7d" },
    );

    // 2. Gửi token vào HttpOnly Cookie bảo mật
    res.cookie("token", token, {
      httpOnly: true, // Chặn JavaScript đọc token (Chống XSS hoàn hảo)
      secure: false, // Để false khi chạy localhost (Khi nào lên production có HTTPS thì bật true)
      sameSite: "lax", // Cấu hình phù hợp cho môi trường dev kết nối giữa port 5173 và 5000
      maxAge: 7 * 24 * 60 * 60 * 1000, // Hết hạn sau 7 ngày (Tính bằng mili-giây)
    });

    // 3. Trả về thông tin user (Không chứa token trong phần JSON này nữa)
    res.json({
      message: "Đăng nhập thành công",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    res.status(500).json({ message: "Lỗi server" });
  }
};
