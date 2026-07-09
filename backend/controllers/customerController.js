const Customer = require("../models/customerModel");
const Order = require("../models/orderModel");

// [GET] /api/customers - Lấy toàn bộ danh sách khách hàng (Có kèm tìm kiếm)
exports.getAllCustomers = async (req, res) => {
  try {
    const { search } = req.query;
    let query = {};

    if (search) {
      query = {
        $or: [
          { name: { $regex: search, $options: "i" } },
          { phone: { $regex: search, $options: "i" } },
        ],
      };
    }

    const customers = await Customer.find(query).sort({ updatedAt: -1 });
    res.status(200).json(customers);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Lỗi lấy danh sách khách hàng", error: error.message });
  }
};

// [GET] /api/customers/:phone/history - Lấy lịch sử đơn hàng chi tiết của khách hàng
exports.getCustomerHistory = async (req, res) => {
  try {
    const { phone } = req.params;

    if (!phone) {
      return res
        .status(400)
        .json({ message: "Thiếu số điện thoại khách hàng" });
    }

    // Xử lý chuỗi số điện thoại thô để tránh lỗi khoảng trắng
    const cleanPhone = phone.trim();

    // 🌟 SỬA TẠI ĐÂY: Dùng $or để quét cả 2 trường hợp đặt tên thuộc tính 'phone' hoặc 'customerPhone' trong DB Order
    const history = await Order.find({
      $or: [{ phone: cleanPhone }, { customerPhone: cleanPhone }],
    })
      .populate("products.product")
      .sort({ createdAt: -1 }); // Đơn mới nhất xếp lên đầu

    res.status(200).json(history);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Lỗi lấy lịch sử thuê đồ", error: error.message });
  }
};

// [PUT] /api/customers/:id - Cập nhật thông tin hoặc ghi chú khách hàng
exports.updateCustomer = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, address, note } = req.body;

    const updatedCustomer = await Customer.findByIdAndUpdate(
      id,
      { name, address, note },
      { new: true, runValidators: true },
    );

    if (!updatedCustomer) {
      return res.status(404).json({ message: "Không tìm thấy khách hàng" });
    }

    res.status(200).json(updatedCustomer);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Lỗi cập nhật khách hàng", error: error.message });
  }
};
