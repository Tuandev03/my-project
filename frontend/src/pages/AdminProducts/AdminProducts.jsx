// src/pages/Admin/AdminProducts.jsx
import React, { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchProducts,
  createProduct,
  clearProductError,
  updateProduct,
  deleteProduct,
} from "../../features/productSlice";
import { toast } from "react-toastify";

// Import các component con đã được tách biệt
import ProductTable from "./components/ProductTable";
import ProductFormModal from "./components/ProductFormModal";
import DeleteConfirmModal from "./components/DeleteConfirmModal";

const AdminProducts = () => {
  const dispatch = useDispatch();
  const {
    items: products,
    loading,
    error,
  } = useSelector((state) => state.products);

  // Quản lý trạng thái đóng/mở các Modal và data tạm thời
  const [isOpenFormModal, setIsOpenFormModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);

  const [isOpenDeleteModal, setIsOpenDeleteModal] = useState(false);
  const [productToDelete, setProductToDelete] = useState(null);

  // 🔍 STATE PHỤC VỤ TÌM KIẾM VÀ LỌC DANH MỤC
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");

  useEffect(() => {
    dispatch(fetchProducts());
  }, [dispatch]);

  useEffect(() => {
    if (error) {
      toast.error(error);
      dispatch(clearProductError());
    }
  }, [error, dispatch]);

  // 🛠️ TỰ ĐỘNG TRÍCH XUẤT DANH MỤC ĐỘNG TỪ TRONG KHO ĐỂ LÀM MENU LỌC
  const categoriesList = products
    ? [...new Set(products.map((p) => p.category).filter(Boolean))]
    : [];

  // 🛠️ XỬ LÝ LỌC SẢN PHẨM TRỰC TIẾP Ở FRONTEND
  const filteredProducts = products?.filter((product) => {
    // 1. Tìm theo tên sản phẩm (không phân biệt chữ hoa, chữ thường)
    const matchesSearch = product.name
      ?.toLowerCase()
      .includes(searchTerm.toLowerCase());

    // 2. Lọc theo danh mục đã chọn
    const matchesCategory = selectedCategory
      ? product.category === selectedCategory
      : true;

    return matchesSearch && matchesCategory;
  });

  // XỬ LÝ GỬI FORM (ĐÃ ĐỒNG BỘ - NHẬN DATA CHUẨN TỪ MODAL)
  const handleFormSubmit = async (cleanValues) => {
    try {
      if (editingProduct) {
        await dispatch(
          updateProduct({ id: editingProduct._id, productData: cleanValues }),
        ).unwrap();
        toast.success("Cập nhật thông tin áo dài thành công!");
      } else {
        await dispatch(createProduct(cleanValues)).unwrap();
        toast.success("Thêm sản phẩm áo dài mới thành công!");
      }
      handleCloseFormModal();
    } catch (backendError) {
      console.error("Lỗi hệ thống hoặc lỗi trả về từ Backend:", backendError);
      toast.error(backendError || "Có lỗi xảy ra, vui lòng thử lại");
    }
  };

  const handleCloseFormModal = () => {
    setIsOpenFormModal(false);
    setEditingProduct(null);
  };

  const handleOpenEdit = (product) => {
    setEditingProduct(product);
    setIsOpenFormModal(true);
  };

  const handleOpenDelete = (product) => {
    setProductToDelete(product);
    setIsOpenDeleteModal(true);
  };

  const handleConfirmDelete = async () => {
    if (!productToDelete) return;
    try {
      await dispatch(deleteProduct(productToDelete._id)).unwrap();
      toast.success(`Đã xóa mẫu áo dài "${productToDelete.name}" thành công!`);
    } catch (err) {
      toast.error(err || "Không thể xóa sản phẩm");
    } finally {
      setIsOpenDeleteModal(false);
      setProductToDelete(null);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* SIDEBAR */}
      <aside className="w-64 bg-slate-900 text-white flex flex-col fixed h-full z-10">
        <div className="p-5 text-xl font-black tracking-wider border-b border-slate-800 text-center text-indigo-400">
          ÁO DÀI ADMIN
        </div>
        <nav className="flex-1 p-4 space-y-2">
          <a
            href="/admin/dashboard"
            className="flex items-center space-x-3 px-4 py-3 rounded-xl text-slate-400 hover:bg-slate-800 hover:text-white transition-all font-semibold"
          >
            <span>📊</span> <span>Bảng điều khiển</span>
          </a>
          <a
            href="#"
            className="flex items-center space-x-3 px-4 py-3 rounded-xl bg-indigo-600 text-white font-semibold"
          >
            <span>📦</span>
            <span>Quản lý sản phẩm</span>
          </a>
          <a
            href="/admin/orders"
            className="flex items-center space-x-3 px-4 py-3 rounded-xl text-slate-400 hover:bg-slate-800 hover:text-white transition-all font-semibold"
          >
            <span>📋</span> <span>Quản lý đơn hàng</span>
          </a>

          <a
            href="/admin/customers"
            className="flex items-center space-x-3 px-4 py-3 rounded-xl text-slate-400 hover:bg-slate-800 hover:text-white transition-all font-semibold"
          >
            <span>👥</span> <span>Quản lý khách hàng</span>
          </a>
        </nav>
      </aside>

      {/* VÙNG CHỨA NỘI DUNG */}
      <div className="flex-1 pl-64 flex flex-col">
        <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-8 sticky top-0 z-9">
          <h1 className="text-lg font-bold text-gray-800">Hệ thống quản trị</h1>
        </header>

        <main className="p-8 flex-1">
          {/* HEADER CHÍNH */}
          <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
            <div>
              <h2 className="text-2xl font-black text-gray-900">
                Danh Sách Áo Dài
              </h2>
              <p className="text-sm text-gray-500">
                Quản lý kho hàng và trạng thái hiện tại
              </p>
            </div>
            <button
              onClick={() => setIsOpenFormModal(true)}
              className="px-5 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold rounded-xl shadow-md cursor-pointer active:scale-95 transition-all mt-4 md:mt-0"
            >
              + Thêm Áo Dài Mới
            </button>
          </div>

          {/* 🔍 THANH BỘ LỌC TÌM KIẾM MỚI THÊM */}
          <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm mb-6 grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
            {/* Ô tìm kiếm tên */}
            <div className="md:col-span-8 relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
                🔍
              </span>
              <input
                type="text"
                placeholder="Tìm kiếm nhanh theo tên trang phục..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 text-sm text-gray-700 bg-gray-50/50"
              />
              {searchTerm && (
                <button
                  onClick={() => setSearchTerm("")}
                  className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-400 hover:text-gray-600 text-xs"
                >
                  Xóa
                </button>
              )}
            </div>

            {/* Dropdown lọc danh mục */}
            <div className="md:col-span-4">
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full px-3 py-2 border rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 text-sm text-gray-700 font-medium bg-gray-50/50"
              >
                <option value="">-- Tất cả danh mục --</option>
                {categoriesList.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* TABLE COMPONENT CON (Truyền danh sách đã lọc filteredProducts vào đây) */}
          <ProductTable
            products={filteredProducts}
            loading={loading}
            onEdit={handleOpenEdit}
            onDelete={handleOpenDelete}
          />
        </main>
      </div>

      {/* FORM MODAL COMPONENT CON */}
      <ProductFormModal
        isOpen={isOpenFormModal}
        onClose={handleCloseFormModal}
        editingProduct={editingProduct}
        onSubmit={handleFormSubmit}
      />

      {/* DELETE CONFIRM COMPONENT CON */}
      <DeleteConfirmModal
        isOpen={isOpenDeleteModal}
        onClose={() => {
          setIsOpenDeleteModal(false);
          setProductToDelete(null);
        }}
        onConfirm={handleConfirmDelete}
        itemName={productToDelete?.name || ""}
      />
    </div>
  );
};

export default AdminProducts;
