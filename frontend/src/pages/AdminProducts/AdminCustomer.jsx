import React, { useEffect, useState } from "react";
import axios from "axios";
import CustomerHistoryModal from "../../pages/AdminProducts/components/CustomerHistoryModal";

const AdminCustomer = () => {
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);

  // State điều khiển Modal lịch sử
  const [historyModalOpen, setHistoryModalOpen] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState(null);

  // State điều khiển Modal cập nhật ghi chú nhanh
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [noteText, setNoteText] = useState("");
  const [addressText, setAddressText] = useState("");

  useEffect(() => {
    fetchCustomers();
  }, []);

  const fetchCustomers = async (searchKey = "") => {
    setLoading(true);
    try {
      const response = await axios.get(`/api/customers?search=${searchKey}`);
      setCustomers(response.data);
    } catch (error) {
      console.error("Lỗi tải danh sách khách hàng:", error);
    } finally {
      setLoading(false);
    }
  };

  // Xử lý tìm kiếm khi gõ
  const handleSearchChange = (e) => {
    const value = e.target.value;
    setSearch(value);
    fetchCustomers(value); // Tìm kiếm trực tiếp thời gian thực (Realtime)
  };

  // Mở modal xem lịch sử đơn hàng
  const handleOpenHistory = (customer) => {
    setSelectedCustomer(customer);
    setHistoryModalOpen(true);
  };

  // Mở nhanh modal sửa ghi chú/địa chỉ
  const handleOpenEdit = (customer) => {
    setSelectedCustomer(customer);
    setAddressText(customer.address || "");
    setNoteText(customer.note || "");
    setEditModalOpen(true);
  };

  // Gửi API cập nhật thông tin sửa đổi
  const handleUpdateCustomer = async () => {
    try {
      const response = await axios.put(
        `/api/customers/${selectedCustomer._id}`,
        {
          address: addressText,
          note: noteText,
          name: selectedCustomer.name, // Giữ nguyên tên gốc
        },
      );
      if (response.data) {
        alert("Cập nhật thông tin khách hàng thành công!");
        setEditModalOpen(false);
        fetchCustomers(search); // Load lại danh sách hiện tại
      }
    } catch (error) {
      console.error("Lỗi cập nhật khách hàng:", error);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex w-full">
      {/* 🛠️ SIDEBAR - GIỮ CỐ ĐỊNH BÊN TRÁI */}
      <aside className="w-64 bg-slate-900 text-white flex flex-col fixed inset-y-0 left-0 z-20 shadow-xl">
        <div className="p-5 text-xl font-black tracking-wider border-b border-slate-800 text-center text-indigo-400">
          ÁO DÀI ADMIN
        </div>
        <nav className="flex-1 p-4 space-y-2">
          <a
            href="/admin/dashboard"
            className="flex items-center space-x-3 px-4 py-3 rounded-xl text-slate-400 hover:bg-slate-800 hover:text-white transition-all font-semibold text-sm"
          >
            <span>📊</span> <span>Bảng điều khiển</span>
          </a>
          <a
            href="/admin/products"
            className="flex items-center space-x-3 px-4 py-3 rounded-xl text-slate-400 hover:bg-slate-800 hover:text-white transition-all font-semibold text-sm"
          >
            <span>📦</span> <span>Quản lý sản phẩm</span>
          </a>
          <a
            href="/admin/orders"
            className="flex items-center space-x-3 px-4 py-3 rounded-xl text-slate-400 hover:bg-slate-800 hover:text-white transition-all font-semibold text-sm"
          >
            <span>📋</span> <span>Quản lý đơn hàng</span>
          </a>
          {/* Đổi Active màu tím sáng (bg-indigo-600) cho đúng trang Khách Hàng */}
          <a
            href="/admin/customer"
            className="flex items-center space-x-3 px-4 py-3 rounded-xl bg-indigo-600 text-white font-semibold text-sm shadow-md"
          >
            <span>👥</span> <span>Quản lý khách hàng</span>
          </a>
        </nav>
      </aside>

      {/* 🛠️ NỘI DUNG CHÍNH BÊN PHẢI - THỤT LỀ TRÁNH ĐÈ SIDEBAR */}
      <div className="flex-1 pl-64 flex flex-col min-w-0">
        <div className="p-6 w-full flex-1">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            {/* Tiêu đề & Ô tìm kiếm */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
              <h2 className="text-2xl font-bold text-gray-800 border-l-4 border-indigo-600 pl-3">
                Quản Lý Khách Hàng
              </h2>
              <div className="w-full sm:w-80">
                <input
                  type="text"
                  placeholder="Tìm theo tên hoặc số điện thoại..."
                  value={search}
                  onChange={handleSearchChange}
                  className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm bg-gray-50 transition-all"
                />
              </div>
            </div>

            {/* Bảng danh sách */}
            <div className="overflow-x-auto rounded-xl border border-gray-100">
              <table className="w-full text-left border-collapse bg-white text-sm text-gray-600">
                <thead className="bg-gray-50 text-gray-700 font-semibold border-b border-gray-100">
                  <tr>
                    <th className="px-4 py-3.5">Tên khách hàng</th>
                    <th className="px-4 py-3.5">Số điện thoại</th>
                    <th className="px-4 py-3.5">Địa chỉ giao hàng</th>
                    <th className="px-4 py-3.5 text-center">Số đơn thuê</th>
                    <th className="px-4 py-3.5 text-right">Tổng chi tiêu</th>
                    <th className="px-4 py-3.5 text-center">Số lần vi phạm</th>
                    <th className="px-4 py-3.5">Ghi chú</th>
                    <th className="px-4 py-3.5 text-center">Hành động</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {loading ? (
                    <tr>
                      <td
                        colSpan="8"
                        className="text-center py-8 text-gray-400 italic"
                      >
                        Đang tải danh sách khách hàng...
                      </td>
                    </tr>
                  ) : customers.length === 0 ? (
                    <tr>
                      <td
                        colSpan="8"
                        className="text-center py-8 text-gray-400 italic"
                      >
                        Không tìm thấy khách hàng nào.
                      </td>
                    </tr>
                  ) : (
                    customers.map((customer) => (
                      <tr
                        key={customer._id}
                        className="hover:bg-slate-50/60 transition-colors"
                      >
                        <td className="px-4 py-3.5 font-semibold text-gray-900">
                          {customer.name}
                        </td>
                        <td className="px-4 py-3.5 font-mono text-gray-500 text-xs">
                          {customer.phone}
                        </td>
                        <td className="px-4 py-3.5 max-w-xs truncate text-gray-500">
                          {customer.address}
                        </td>
                        <td className="px-4 py-3.5 text-center font-bold text-indigo-600">
                          {customer.totalOrders}
                        </td>
                        <td className="px-4 py-3.5 text-right font-bold text-emerald-600">
                          {customer.totalSpent?.toLocaleString()} đ
                        </td>
                        <td className="px-4 py-3.5 text-center">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                              customer.penaltyCount > 0
                                ? "bg-rose-50 text-rose-600 border border-rose-100"
                                : "bg-gray-100 text-gray-500"
                            }`}
                          >
                            {customer.penaltyCount}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 max-w-xs truncate text-xs italic text-gray-400">
                          {customer.note || "---"}
                        </td>
                        <td className="px-4 py-3.5 text-center space-x-2 whitespace-nowrap">
                          <button
                            onClick={() => handleOpenHistory(customer)}
                            className="text-xs bg-indigo-50 text-indigo-600 border border-indigo-100 px-3 py-1.5 rounded-lg hover:bg-indigo-600 hover:text-white transition-all font-medium"
                          >
                            Lịch sử thuê
                          </button>
                          <button
                            onClick={() => handleOpenEdit(customer)}
                            className="text-xs bg-gray-50 text-gray-600 border border-gray-200 px-3 py-1.5 rounded-lg hover:bg-gray-200 transition-all font-medium"
                          >
                            Sửa
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* 💥 MODAL 1: XEM CHI TIẾT LỊCH SỬ THUÊ ĐỒ */}
      <CustomerHistoryModal
        isOpen={historyModalOpen}
        onClose={() => setHistoryModalOpen(false)}
        customerPhone={selectedCustomer?.phone}
        customerName={selectedCustomer?.name}
      />

      {/* 💥 MODAL 2: CHỈNH SỬA NHANH ĐỊA CHỈ & GHI CHÚ */}
      {editModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex justify-center items-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6 border border-gray-50 animate-in fade-in zoom-in-95 duration-150">
            <h3 className="text-lg font-bold text-gray-800 mb-4">
              Cập nhật thông tin khách hàng
            </h3>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1">
                  Địa chỉ mặc định
                </label>
                <input
                  type="text"
                  value={addressText}
                  onChange={(e) => setAddressText(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1">
                  Ghi chú hệ thống
                </label>
                <textarea
                  rows="3"
                  value={noteText}
                  onChange={(e) => setNoteText(e.target.value)}
                  placeholder="Ví dụ: Khách quen VIP, hay cọc muộn, cần kiểm tra kỹ đồ..."
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm resize-none"
                />
              </div>
            </div>

            <div className="flex justify-end space-x-2 mt-6">
              <button
                onClick={() => setEditModalOpen(false)}
                className="px-4 py-2 bg-gray-100 text-gray-600 text-sm font-medium rounded-lg hover:bg-gray-200 transition-all"
              >
                Hủy
              </button>
              <button
                onClick={handleUpdateCustomer}
                className="px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-all shadow-sm"
              >
                Lưu thay đổi
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminCustomer;
