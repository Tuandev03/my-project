const express = require('express');
const router = express.Router();
const { getAllProducts, getProductById, createProduct, updateProduct, deleteProduct } = require('../controllers/productController');
const { verifyToken, isAdmin } = require('../middlewares/authMiddleware');
// Khách và admin đều dùng được
router.get('/', getAllProducts);
router.get('/:id', getProductById);

// Các quyền chỉnh sửa của Admin
router.post('/', createProduct);
router.put('/:id', updateProduct);
router.delete('/:id', deleteProduct);



module.exports = router;