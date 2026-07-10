import React from "react";

const ProductTable = ({ products, loading, onEdit, onDelete }) => {
  const formatCurrency = (value) => {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(value);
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
              <th className="px-6 py-4">Tồn kho theo Size (Sẵn có / Tổng)</th>
              <th className="px-6 py-4">Trạng thái kho</th>
              <th className="px-6 py-4 text-center">Hành động</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 text-sm">
            {loading ? (
              <tr>
                <td
                  colSpan="7"
                  className="text-center py-8 font-medium text-gray-500"
                >
                  Đang tải dữ liệu áo dài từ máy chủ...
                </td>
              </tr>
            ) : !products || products.length === 0 ? (
              <tr>
                <td
                  colSpan="7"
                  className="text-center py-8 font-medium text-gray-500"
                >
                  Chưa có sản phẩm nào trong kho.
                </td>
              </tr>
            ) : (
              products.map((product) => {
                // Tính tổng tồn kho khả dụng của toàn bộ các size cộng lại
                let totalAvailable = 0;
                let totalStockAll = 0;

                if (product.sizes && product.sizes.length > 0) {
                  product.sizes.forEach((s) => {
                    totalStockAll += s.totalStock || 0;
                    totalAvailable +=
                      (s.totalStock || 0) - (s.rentedCount || 0);
                  });
                }

                return (
                  <tr key={product._id} className="hover:bg-slate-50/70">
                    <td className="px-6 py-4">
                      <img
                        src={
                          product.images?.[0] ||
                          "https://via.placeholder.com/150"
                        }
                        alt=""
                        className="w-14 h-14 object-cover rounded-xl border border-gray-100"
                      />
                    </td>
                    <td className="px-6 py-4 font-semibold text-gray-950">
                      {product.name}
                    </td>
                    <td className="px-6 py-4 text-gray-500">
                      {product.category}
                    </td>
                    <td className="px-6 py-4 font-bold">
                      {formatCurrency(product.pricePerDay)}
                    </td>

                    {/* 🛠️ HIỂN THỊ CHI TIẾT SỐ LƯỢNG SẴN CÓ / TỔNG KHO THEO SIZE */}
                    <td className="px-6 py-4">
                      <div className="flex flex-wrap gap-1.5 max-w-xs">
                        {product.sizes && product.sizes.length > 0 ? (
                          product.sizes.map((s, index) => {
                            const available =
                              (s.totalStock || 0) - (s.rentedCount || 0);
                            const isOutOfStock = available <= 0;

                            return (
                              <span
                                key={s._id || `${s.size}-${index}`}
                                className={`px-2 py-0.5 text-xs font-bold rounded border tracking-wide ${
                                  isOutOfStock
                                    ? "bg-red-50 text-red-400 border-red-100 line-through"
                                    : "bg-indigo-50 text-indigo-700 border-indigo-100"
                                }`}
                              >
                                {s.size} ({available}/{s.totalStock})
                              </span>
                            );
                          })
                        ) : (
                          <span className="text-gray-400 text-xs italic">
                            Chưa nhập size
                          </span>
                        )}
                      </div>
                    </td>

                    {/* 🛠️ TỰ ĐỘNG HIỂN THỊ BADGE TRẠNG THÁI THEO SỐ LƯỢNG THỰC TẾ */}
                    <td className="px-6 py-4">
                      {totalStockAll === 0 ? (
                        <span className="px-2.5 py-1 text-xs font-semibold rounded-full border bg-gray-100 text-gray-500 border-gray-200">
                          Chưa nhập hàng
                        </span>
                      ) : totalAvailable > 0 ? (
                        <span className="px-2.5 py-1 text-xs font-semibold rounded-full border bg-green-100 text-green-800 border-green-200">
                          Còn ({totalAvailable} cái)
                        </span>
                      ) : (
                        <span className="px-2.5 py-1 text-xs font-semibold rounded-full border bg-red-100 text-red-800 border-red-200">
                          Hết hàng sạch
                        </span>
                      )}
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
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ProductTable;
