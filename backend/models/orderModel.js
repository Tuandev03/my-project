const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema(
  {
    customerName: {
      type: String,
      required: [true, "Tên khách hàng không được để trống"],
    },
    customerPhone: {
      type: String,
      required: [true, "Số điện thoại không được để trống"],
    },
    shippingAddress: {
      type: String,
      default: "Nhận tại cửa hàng",
    },
    startDate: {
      type: Date,
      required: [true, "Ngày nhận đồ không được để trống"],
    },
    endDate: {
      type: Date,
      required: [true, "Ngày hẹn trả đồ không được để trống"],
    },
    // 💥 Ngày thực tế khách đem đồ tới trả (Đã xóa bỏ phần lặp lại ở dưới)
    actualReturnDate: {
      type: Date,
    },
    discount: {
      type: Number,
      default: 0,
    },
    deposit: {
      type: Number,
      default: 0,
    },
    // 💥 Tiền phạt phát sinh (Hư hỏng, giặt ủi, quá hạn)
    penaltyFee: {
      type: Number,
      default: 0,
    },
    // 💥 Lý do phạt phát sinh
    penaltyReason: {
      type: String,
      default: "",
    },
    // 💥 Số tiền thực tế đã trả lại cho khách khi làm thủ tục trả đồ
    returnedDeposit: {
      type: Number,
      default: 0,
    },
    totalAmount: {
      type: Number,
      required: [true, "Tổng tiền không được để trống"], // totalAmount cuối cùng = (Tiền thuê - discount) + penaltyFee
    },
    status: {
      type: String,
      enum: [
        "Chờ duyệt",
        "Đã duyệt",
        "Đang thuê",
        "Đã trả đồ", // Đồ đã về kho nhưng chưa kiểm tra xong
        "Hoàn thành", // Đã kiểm tra xong, tính phí phạt, hoàn cọc và đóng đơn
        "Đã hủy",
      ],
      default: "Chờ duyệt",
    },
    products: [
      {
        product: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Product",
          required: true,
        },
        size: {
          type: String,
          enum: ["S", "M", "L", "XL", "XXL"],
          required: true,
        },
        quantity: {
          type: Number,
          default: 1,
        },
        price: {
          type: Number,
          required: true,
        },
      },
    ],
  },
  { timestamps: true },
);

module.exports = mongoose.model("Order", orderSchema);
