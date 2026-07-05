const Product = require('../models/Products');


// Lấy toàn bộ sản phẩm (cho cả khách và admin)
exports.getAllProducts = async (req, res) => {
  try {
    const products = await Product.find().sort({ createdAt: -1 });
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi không lấy được sản phẩm' });
  }
};

// Lấy chi tiết 1 sản phẩm theo ID
exports.getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Không tìm thấy sản phẩm' });
    res.json(product);
  } catch (error) {
    res.status(500).json({ message: 'ID không hợp lệ hoặc lỗi server' });
  }
};

// Admin: Thêm áo dài mới (CREATE)
exports.createProduct = async (req, res) => {
  try {
    const newProduct = new Product(req.body);
    await newProduct.save();
    res.status(201).json({ message: 'Thêm áo dài thành công!', product: newProduct });
  } catch (error) {
    res.status(400).json({ message: 'Lỗi dữ liệu đầu vào', error: error.message });
  }
};

// Admin: Sửa thông tin áo dài (UPDATE)
exports.updateProduct = async (req, res) => {
  try {
    const updatedProduct = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!updatedProduct) return res.status(404).json({ message: 'Không tìm thấy sản phẩm' });
    res.json({ message: 'Cập nhật thành công!', product: updatedProduct });
  } catch (error) {
    res.status(400).json({ message: 'Lỗi cập nhật' });
  }
};

// Admin: Xóa áo dài (DELETE)
exports.deleteProduct = async (req, res) => {
  try {
    const deletedProduct = await Product.findByIdAndDelete(req.params.id);
    if (!deletedProduct) return res.status(404).json({ message: 'Không tìm thấy sản phẩm' });
    res.json({ message: 'Đã xóa sản phẩm thành công!' });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi khi xóa sản phẩm' });
  }
};