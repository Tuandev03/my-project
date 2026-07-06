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
import ProductFormModal from "./components//ProductFormModal";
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

  useEffect(() => {
    dispatch(fetchProducts());
  }, [dispatch]);

  useEffect(() => {
    if (error) {
      toast.error(error);
      dispatch(clearProductError());
    }
  }, [error, dispatch]);

  // Xử lý gửi Form (Dùng chung cho cả Create và Update)
  const handleFormSubmit = async (formikValues) => {
    try {
      const imagesArray = formikValues.imagesInput
        .split(",")
        .map((img) => img.trim())
        .filter((img) => img !== "");

      const submitData = { ...formikValues, images: imagesArray };
      delete submitData.imagesInput;

      if (editingProduct) {
        await dispatch(
          updateProduct({ id: editingProduct._id, productData: submitData }),
        ).unwrap();
        toast.success("Cập nhật thông tin áo dài thành công!");
      } else {
        await dispatch(createProduct(submitData)).unwrap();
        toast.success("Thêm sản phẩm áo dài mới thành công!");
      }
      handleCloseFormModal();
    } catch (backendError) {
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
            href="#"
            className="flex items-center space-x-3 px-4 py-3 rounded-xl bg-indigo-600 text-white font-semibold"
          >
            <span>📦</span>
            <span>Quản lý sản phẩm</span>
          </a>
        </nav>
      </aside>

      {/* VÙNG CHỨA NỘI DUNG */}
      <div className="flex-1 pl-64 flex flex-col">
        <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-8 sticky top-0 z-9">
          <h1 className="text-lg font-bold text-gray-800">Hệ thống quản trị</h1>
        </header>

        <main className="p-8 flex-1">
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
              className="px-5 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold rounded-xl shadow-md"
            >
              + Thêm Áo Dài Mới
            </button>
          </div>

          {/* TABLE COMPONENT CON */}
          <ProductTable
            products={products}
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
