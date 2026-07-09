const mongoose = require("mongoose");

const customerSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Tên khách hàng không được để trống"],
    },
    phone: {
      type: String,
      required: [true, "Số điện thoại không được để trống"],
      unique: true, // Không cho trùng số điện thoại
      trim: true,
    },
    address: {
      type: String,
      default: "Nhận tại cửa hàng",
    },
    totalOrders: {
      type: Number,
      default: 0, // Tổng số đơn hàng đã đặt
    },
    totalSpent: {
      type: Number,
      default: 0, // Tổng số tiền đã chi tiêu
    },
    penaltyCount: {
      type: Number,
      default: 0, // Số lần vi phạm/bị phạt phát sinh
    },
    note: {
      type: String,
      default: "", // Ghi chú đặc biệt về vị khách này
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Customer", customerSchema);