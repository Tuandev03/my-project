const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    pricePerDay: { type: Number, required: true },
    description: { type: String },
    category: { type: String, required: true },
    images: [{ type: String }],
    material: { type: String },
    color: { type: String },

    // 🛠️ CẤU TRÚC LẠI THEO CÁCH 1: Quản lý tổng số lượng tồn kho của từng size
    sizes: [
      {
        size: {
          type: String,
          enum: ["S", "M", "L", "XL", "XXL"],
          required: true,
        },
        totalStock: {
          type: Number,
          default: 0,
          min: [0, "Số lượng trong kho không thể âm"],
        },
        rentedCount: {
          type: Number,
          default: 0,
          min: [0, "Số lượng đã thuê không thể âm"],
        },
      },
    ],
    // Bỏ hoàn toàn trường status tổng, trạng thái sản phẩm sẽ do (totalStock - rentedCount) quyết định.
  },
  { timestamps: true },
);

module.exports = mongoose.model("Product", productSchema);
