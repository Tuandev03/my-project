const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: { type: String, required: true },
  pricePerDay: { type: Number, required: true },
  description: { type: String },
  category: { type: String, required: true },
  images: [{ type: String }], // Mảng chứa nhiều link ảnh phụ như bạn yêu cầu
  sizes: [{ type: String }],  // Mảng các size: ['S', 'M', 'L']
  material: { type: String },
  color: { type: String },
  status: { 
    type: String, 
    enum: ['Chưa thuê', 'Đã thuê', 'Đang giặt ủi', 'Bảo dưỡng'], 
    default: 'Chưa thuê' 
  }
}, { timestamps: true });

module.exports = mongoose.model('Product', productSchema);