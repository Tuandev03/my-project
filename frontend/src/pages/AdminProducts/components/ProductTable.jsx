// src/pages/Admin/ProductTable.jsx
import React from "react";

const ProductTable = ({ products, loading, onEdit, onDelete }) => {
  const formatCurrency = (value) => {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(value);
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case "Chưa thuê": return "bg-green-100 text-green-800 border-green-200";
      case "Đã thuê": return "bg-blue-100 text-blue-800 border-blue-200";
      case "Đang giặt ủi": return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "Bảo dưỡng": return "bg-red-100 text-red-800 border-red-200";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-200 text-xs font-semibold text-gray-600 uppercase">
              <th className="px-6 py-4">Hình ảnh</th>
              <th className="px-6 py-4">Tên sản phẩm</th>
              <th className="px-6 py-4">Danh mục</th>
              <th className="px-6 py-4">Giá / Ngày</th>
              <th className="px-6 py-4">Size</th>
              <th className="px-6 py-4">Trạng thái</th>
              <th className="px-6 py-4 text-center">Hành động</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 text-sm">
            {loading ? (
              <tr>
                <td colSpan="7" className="text-center py-8 font-medium text-gray-500">
                  Đang tải dữ liệu áo dài từ máy chủ...
                </td>
              </tr>
            ) : !products || products.length === 0 ? (
              <tr>
                <td colSpan="7" className="text-center py-8 font-medium text-gray-500">
                  Chưa có sản phẩm nào trong kho hoặc máy chủ chưa phản hồi.
                </td>
              </tr>
            ) : (
              products.map((product) => (
                <tr key={product._id} className="hover:bg-slate-50/70">
                  <td className="px-6 py-4">
                    <img
                      src={product.images?.[0] || "https://via.placeholder.com/150"}
                      alt=""
                      className="w-14 h-14 object-cover rounded-xl border border-gray-100"
                    />
                  </td>
                  <td className="px-6 py-4 font-semibold text-gray-950">{product.name}</td>
                  <td className="px-6 py-4 text-gray-500">{product.category}</td>
                  <td className="px-6 py-4 font-bold">{formatCurrency(product.pricePerDay)}</td>
                  <td className="px-6 py-4">
                    <div className="flex gap-1">
                      {product.sizes?.map((size) => (
                        <span key={size} className="px-2 py-0.5 bg-slate-100 text-slate-700 text-xs font-bold rounded border">
                          {size}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2.5 py-1 text-xs font-semibold rounded-full border ${getStatusBadge(product.status)}`}>
                      {product.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <button
                      onClick={() => onEdit(product)}
                      className="text-blue-600 font-semibold mr-3 hover:underline"
                    >
                      Sửa
                    </button>
                    <button
                      onClick={() => onDelete(product)}
                      className="text-red-600 font-semibold hover:underline"
                    >
                      Xóa
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ProductTable;