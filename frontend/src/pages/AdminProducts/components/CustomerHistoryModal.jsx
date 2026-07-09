import React, { useEffect, useState } from "react";
import axios from "axios";

const CustomerHistoryModal = ({
  isOpen,
  onClose,
  customerPhone,
  customerName,
}) => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen && customerPhone) {
      fetchHistory();
    }
  }, [isOpen, customerPhone]);

  const fetchHistory = async () => {
    setLoading(true);
    try {
      const response = await axios.get(
        `/api/customers/${customerPhone}/history`,
      );
      setHistory(response.data);
    } catch (error) {
      console.error("Lỗi lấy lịch sử khách hàng:", error);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[85vh] flex flex-col">
        {/* Header */}
        <div className="p-4 border-b flex justify-between items-center bg-gray-50 rounded-t-lg">
          <h3 className="text-xl font-bold text-gray-800">
            Lịch sử thuê đồ:{" "}
            <span className="text-blue-600">{customerName}</span> (
            {customerPhone})
          </h3>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 text-2xl font-semibold"
          >
            &times;
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto flex-1">
          {loading ? (
            <div className="text-center py-8 text-gray-500">
              Đang tải lịch sử...
            </div>
          ) : history.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              Khách hàng này chưa có lịch sử đơn hàng hoàn thành.
            </div>
          ) : (
            <div className="space-y-6">
              {history.map((order) => (
                <div
                  key={order._id}
                  className="border rounded-lg p-4 bg-gray-50 hover:shadow-sm transition"
                >
                  {/* Thông tin chung của đơn */}
                  <div className="flex flex-wrap justify-between items-center border-b pb-2 mb-3">
                    <div>
                      <span className="font-semibold text-gray-700">
                        Mã đơn:{" "}
                      </span>
                      <span className="text-sm text-gray-500">
                        #{order._id.slice(-6).toUpperCase()}
                      </span>
                      <span className="ml-4 text-xs bg-gray-200 text-gray-700 px-2 py-1 rounded">
                        {new Date(order.startDate).toLocaleDateString("vi-VN")}{" "}
                        - {new Date(order.endDate).toLocaleDateString("vi-VN")}
                      </span>
                    </div>
                    <span
                      className={`px-2 py-1 rounded text-xs font-semibold ${
                        order.status === "Hoàn thành"
                          ? "bg-green-100 text-green-800"
                          : order.status === "Đang thuê"
                            ? "bg-blue-100 text-blue-800"
                            : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {order.status}
                    </span>
                  </div>

                  {/* Danh sách sản phẩm trong đơn */}
                  <div className="space-y-2">
                    {order.products?.map((item, idx) => (
                      <div
                        key={idx}
                        className="flex justify-between items-center text-sm text-gray-600"
                      >
                        <div>
                          <span className="font-medium text-gray-800">
                            {item.product?.name || "Sản phẩm đã xóa"}
                          </span>
                          <span className="ml-2 text-xs bg-gray-200 px-1.5 py-0.5 rounded">
                            Size: {item.size}
                          </span>
                          <span className="ml-2 text-gray-400">
                            x{item.quantity}
                          </span>
                        </div>
                        <span>{item.price?.toLocaleString()} đ</span>
                      </div>
                    ))}
                  </div>

                  {/* Tổng kết tiền bạc của đơn đó (Bao gồm Tiền cọc mới thêm) */}
                  <div className="flex justify-between items-center mt-3 pt-2 border-t text-sm">
                    <div className="flex gap-4 text-xs">
                      {/* 🌟 Hiển thị Tiền Cọc */}
                      <span className="text-amber-600 font-semibold bg-amber-50 px-2 py-0.5 rounded border border-amber-100">
                        Tiền cọc: {(order.deposit || 0).toLocaleString()} đ
                      </span>

                      {/* Hiển thị Tiền Phạt nếu có */}
                      {order.penaltyFee > 0 && (
                        <span className="text-red-500 font-medium bg-red-50 px-2 py-0.5 rounded border border-red-100">
                          Phạt: +{order.penaltyFee.toLocaleString()} đ ({order.penaltyReason})
                        </span>
                      )}
                    </div>
                    
                    <div className="font-semibold text-gray-800">
                      Tổng tiền đơn:{" "}
                      <span className="text-blue-600">
                        {order.totalAmount?.toLocaleString()} đ
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t flex justify-end bg-gray-50 rounded-b-lg">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600 transition text-sm font-medium"
          >
            Đóng
          </button>
        </div>
      </div>
    </div>
  );
};

export default CustomerHistoryModal;