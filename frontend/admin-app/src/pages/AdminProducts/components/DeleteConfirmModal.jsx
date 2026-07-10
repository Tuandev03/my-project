// src/pages/Admin/DeleteConfirmModal.jsx
import React from "react";

const DeleteConfirmModal = ({ isOpen, onClose, onConfirm, itemName }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-fadeIn">
      <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl p-6 border border-gray-100">
        <div className="text-center">
          <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto text-2xl mb-4">⚠️</div>
          <h3 className="text-lg font-black text-gray-900 mb-2">Xác nhận xóa sản phẩm?</h3>
          <p className="text-sm text-gray-500 mb-6">
            Bạn có chắc chắn muốn xóa vĩnh viễn mẫu áo dài <span className="font-bold text-gray-800">"{itemName}"</span> khỏi hệ thống dữ liệu? Hành động này không thể hoàn tác.
          </p>
        </div>
        <div className="flex justify-center space-x-3">
          <button type="button" onClick={onClose} className="px-4 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold rounded-xl transition-all w-1/2">Hủy yêu cầu</button>
          <button type="button" onClick={onConfirm} className="px-4 py-2.5 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl shadow-md transition-all w-1/2">Đồng ý xóa</button>
        </div>
      </div>
    </div>
  );
};

export default DeleteConfirmModal;