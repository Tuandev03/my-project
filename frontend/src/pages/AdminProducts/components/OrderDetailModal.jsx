// src/pages/Admin/OrderDetailModal.jsx
import React from 'react';

// Nhận vào 3 props: đơn hàng đang xem (order), hàm đóng modal (onClose), và các hàm format dữ liệu
const OrderDetailModal = ({ order, onClose, formatDate, formatCurrency, getStatusBadge }) => {
  // Nếu không có đơn hàng nào được chọn thì không hiển thị gì cả
  if (!order) return null;

  // FIX BUG: Ép kiểu dữ liệu về Number để tránh lỗi cộng trừ chuỗi (String) từ API/Database gửi về
  const depositAmt = Number(order.deposit || 0);
  const penaltyAmt = Number(order.penaltyFee || 0);

  // Nếu phía Backend đã tính toán sẵn trường returnedDeposit thì dùng luôn, không thì tự động tính toán trừ đi
  const returnedDeposit = order.returnedDeposit !== undefined 
    ? Number(order.returnedDeposit) 
    : Math.max(0, depositAmt - penaltyAmt);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white w-full max-w-xl rounded-2xl shadow-2xl border max-h-[90vh] overflow-y-auto">
        
        {/* Header Modal */}
        <div className="p-5 border-b flex justify-between items-center sticky top-0 bg-white z-10">
          <h3 className="text-lg font-black text-gray-900 uppercase flex items-center gap-2">
            📄 Chi Tiết Đơn Hàng #{order._id?.substring(18).toUpperCase()}
          </h3>
          <button
            onClick={onClose}
            className="text-gray-400 text-2xl font-bold outline-none hover:text-gray-600 transition-colors"
          >
            &times;
          </button>
        </div>

        {/* Nội dung chi tiết */}
        <div className="p-6 space-y-6 text-sm">
          {/* Khối Thông tin khách hàng */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 space-y-2">
            <h4 className="font-bold text-xs uppercase tracking-wider text-indigo-600">
              👤 Thông tin khách hàng
            </h4>
            <div className="grid grid-cols-2 gap-2 text-gray-700">
              <p><strong>Tên khách:</strong> {order.customerName}</p>
              <p><strong>Số điện thoại:</strong> {order.customerPhone}</p>
              <p className="col-span-2"><strong>Địa chỉ nhận đồ:</strong> {order.shippingAddress || "Nhận tại cửa hàng"}</p>
            </div>
          </div>

          {/* Khối Thời gian thuê */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 space-y-2">
            <h4 className="font-bold text-xs uppercase tracking-wider text-amber-600">
              📅 Thời gian thuê đồ
            </h4>
            <div className="grid grid-cols-2 gap-2 text-gray-700">
              <p><strong>Ngày nhận đồ:</strong> {formatDate(order.startDate)}</p>
              <p><strong>Ngày trả đồ (Hẹn):</strong> {formatDate(order.endDate)}</p>
            </div>
          </div>

          {/* Khối Danh sách trang phục thuê */}
          <div className="space-y-2">
            <h4 className="font-bold text-xs uppercase tracking-wider text-gray-500">
              👗 Trang phục thuê ({order.products?.length || 0})
            </h4>
            <div className="space-y-2 max-h-40 overflow-y-auto target-scroll">
              {order.products?.map((item, index) => (
                <div
                  key={index}
                  className="flex justify-between items-center text-xs p-3 bg-white rounded-xl border border-gray-100 shadow-sm gap-3"
                >
                  <div className="flex items-center gap-3">
                    {/* Bổ sung ảnh thumbnail của sản phẩm để nhân viên dễ nhận diện mẫu mã */}
                    <div className="w-12 h-12 rounded-lg bg-gray-100 border overflow-hidden flex-shrink-0 flex items-center justify-center">
                      {item.product?.images && item.product.images[0] ? (
                        <img 
                          src={item.product.images[0]} 
                          alt={item.product?.name} 
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span className="text-[10px] text-gray-400 font-medium">No pic</span>
                      )}
                    </div>
                    <div>
                      <p className="font-bold text-gray-800 text-sm">
                        {item.product?.name || "Mẫu áo dài đã xóa hoặc không tồn tại"}
                      </p>
                      <p className="text-gray-500 mt-0.5">
                        Kích cỡ: <span className="font-semibold text-slate-700">{item.size}</span> | Số lượng: <span className="font-semibold text-slate-700">{item.quantity || 1}</span>
                      </p>
                    </div>
                  </div>
                  <p className="font-black text-gray-900 text-sm flex-shrink-0">
                    {formatCurrency(item.price)}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Khối Trạng thái & Tài chính được tối ưu lại */}
          <div className="border-t pt-4 space-y-4">
            {/* Hiển thị Trạng thái & Ngày thực tế trả đồ (nếu có) */}
            <div className="flex justify-between items-center bg-slate-50 p-3 rounded-xl border border-slate-100">
              <div>
                <p className="text-xs font-bold text-gray-400 uppercase">Trạng thái đơn</p>
                <span className={`inline-block mt-1 px-2.5 py-1 text-xs font-semibold rounded-full border ${getStatusBadge(order.status)}`}>
                  {order.status}
                </span>
              </div>
              {order.actualReturnDate && (
                <div className="text-right">
                  <p className="text-xs font-bold text-gray-400 uppercase">Ngày thực tế trả</p>
                  <p className="font-semibold text-gray-700 mt-0.5">{formatDate(order.actualReturnDate)}</p>
                </div>
              )}
            </div>

            {/* Grid chi tiết dòng tiền thanh toán dịch vụ */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center bg-gray-50/50 p-4 rounded-xl border">
              <div>
                <p className="text-xs font-medium text-gray-500">Tiền thuê gốc</p>
                <p className="text-sm font-bold text-gray-900 mt-0.5">
                  {formatCurrency(order.products?.reduce((sum, item) => sum + (item.price * (item.quantity || 1)), 0) || 0)}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium text-red-500">Đã giảm giá</p>
                <p className="text-sm font-bold text-red-600 mt-0.5">
                  -{formatCurrency(order.discount || 0)}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium text-orange-600">Phí phạt phát sinh</p>
                <p className="text-sm font-bold text-orange-600 mt-0.5">
                  +{formatCurrency(penaltyAmt)}
                </p>
              </div>
              <div>
                <p className="text-xs font-bold text-emerald-600 uppercase tracking-wider">Tổng thu thực tế</p>
                <p className="text-base font-black text-emerald-600 mt-0.5">
                  {formatCurrency(order.totalAmount)}
                </p>
              </div>
            </div>

            {/* Khối quản lý và tất toán tiền cọc giữ đồ */}
            <div className="p-3 bg-amber-50/60 border border-amber-100 rounded-xl flex justify-between items-center text-xs">
              <div>
                <span className="text-gray-600 font-medium">Tiền cọc giữ ban đầu:</span>{" "}
                <strong className="text-amber-700 text-sm">{formatCurrency(depositAmt)}</strong>
              </div>
              <div className="text-right">
                <span className="text-gray-600 font-medium">Đã hoàn trả cọc:</span>{" "}
                <strong className="text-slate-900 text-sm">{formatCurrency(returnedDeposit)}</strong>
              </div>
            </div>

            {/* Hiển thị lý do phạt nếu phát sinh phí phạt lớn hơn 0 */}
            {penaltyAmt > 0 && order.penaltyReason && (
              <div className="text-xs bg-red-50 text-red-700 p-2.5 rounded-lg border border-red-100">
                📌 <strong>Lý do phạt:</strong> {order.penaltyReason}
              </div>
            )}
          </div>
        </div>

        {/* Footer Modal nút Đóng */}
        <div className="p-4 border-t bg-gray-50 flex justify-end rounded-b-2xl">
          <button
            type="button"
            onClick={onClose}
            className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-md transition-all text-xs"
          >
            Đóng lại
          </button>
        </div>
      </div>
    </div>
  );
};

export default OrderDetailModal;