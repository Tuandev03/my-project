// src/pages/Admin/AdminDashboard.jsx
import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import {
  DollarSign,
  ShoppingBag,
  CalendarClock,
  AlertTriangle,
  TrendingUp,
} from "lucide-react";

// Component con hiển thị từng ô thẻ chỉ số KPI
const StatCard = ({ title, value, icon: Icon, colorClass, bgClass }) => (
  <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm flex items-center space-x-4">
    <div className={`p-3 rounded-xl ${bgClass} ${colorClass}`}>
      <Icon className="w-6 h-6" />
    </div>
    <div>
      <p className="text-xs text-gray-500 font-bold uppercase tracking-wider">
        {title}
      </p>
      <h3 className="text-2xl font-black text-gray-900 mt-1">{value}</h3>
    </div>
  </div>
);

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        // Thay đổi URL endpoint này cho khớp với cấu hình proxy hoặc cấu trúc gọi API của bạn
        const res = await axios.get(
          "http://localhost:5000/api/orders/dashboard/stats",
        );
        if (res.data.success) {
          setStats(res.data.data);
        } else {
          setError("Không thể tải dữ liệu từ hệ thống.");
        }
      } catch (err) {
        console.error("Lỗi fetch dashboard stats:", err);
        setError(
          err.response?.data?.message || "Lỗi kết nối đến server backend.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  // Hàm định dạng tiền tệ Việt Nam VNĐ
  const formatCurrency = (value) => {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(value);
  };

  // Định dạng ngày hiển thị gọn gàng
  const formatDate = (dateString) => {
    if (!dateString) return "---";
    return new Date(dateString).toLocaleDateString("vi-VN");
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center pl-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600 mx-auto mb-4"></div>
          <p className="font-bold text-gray-600 text-sm">
            Đang tính toán số liệu hệ thống...
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center pl-64 p-8">
        <div className="bg-red-50 border border-red-200 text-red-700 p-6 rounded-2xl max-w-md text-center">
          <AlertTriangle className="w-12 h-12 mx-auto mb-3 text-red-500" />
          <h3 className="font-bold text-lg mb-1">Đã xảy ra lỗi</h3>
          <p className="text-sm opacity-90">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* SIDEBAR TƯƠNG ĐỒNG VỚI TRANG SẢN PHẨM / ĐƠN HÀNG */}
      <aside className="w-64 bg-slate-900 text-white flex flex-col fixed h-full z-10">
        <div className="p-5 text-xl font-black tracking-wider border-b border-slate-800 text-center text-indigo-400">
          ÁO DÀI ADMIN
        </div>
        <nav className="flex-1 p-4 space-y-2">
          <a
            href="/admin/dashboard"
            className="flex items-center space-x-3 px-4 py-3 rounded-xl bg-indigo-600 text-white font-semibold shadow-md"
          >
            <span>📊</span> <span>Bảng điều khiển</span>
          </a>
          <a
            href="/admin/products"
            className="flex items-center space-x-3 px-4 py-3 rounded-xl text-slate-400 hover:bg-slate-800 hover:text-white transition-all font-semibold"
          >
            <span>📦</span> <span>Quản lý sản phẩm</span>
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

      {/* KHU VỰC NỘI DUNG CHÍNH (MAIN CONTENT) */}
      <div className="flex-1 pl-64 flex flex-col">
        <header className="h-16 bg-white border-b border-gray-200 flex items-center px-8 sticky top-0 z-9 justify-between">
          <h1 className="text-lg font-bold text-gray-800">
            Hệ thống quản trị tiệm thuê
          </h1>
          <div className="text-xs font-semibold text-gray-500 bg-gray-100 px-3 py-1.5 rounded-xl">
            Cập nhật: {new Date().toLocaleTimeString("vi-VN")}
          </div>
        </header>

        <main className="p-8 flex-1 space-y-8">
          {/* TIÊU ĐỀ TRANG */}
          <div>
            <h2 className="text-2xl font-black text-gray-900">
              Tổng Quan Hoạt Động Tiệm
            </h2>
            <p className="text-sm text-gray-500">
              Số liệu thống kê doanh thu thực tế và trạng thái vận hành quay
              vòng trang phục
            </p>
          </div>

          {/* 4 THẺ KPI CHỈ SỐ QUAN TRỌNG */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatCard
              title="Tổng doanh thu thực"
              value={formatCurrency(stats.totalRevenue || 0)}
              icon={DollarSign}
              colorClass="text-emerald-600"
              bgClass="bg-emerald-50 border border-emerald-100"
            />
            <StatCard
              title="Trang phục đang thuê"
              value={`${stats.rentingCount || 0} đơn`}
              icon={ShoppingBag}
              colorClass="text-blue-600"
              bgClass="bg-blue-50 border border-blue-100"
            />
            <StatCard
              title="Cần trả trong ngày"
              value={`${stats.returnTodayCount || 0} đơn`}
              icon={CalendarClock}
              colorClass="text-amber-600"
              bgClass="bg-amber-50 border border-amber-100"
            />
            <StatCard
              title="Đơn quá hạn (Cảnh báo)"
              value={`${stats.overdueCount || 0} đơn`}
              icon={AlertTriangle}
              colorClass="text-red-600"
              bgClass="bg-red-50 border border-red-100"
            />
          </div>

          {/* KHU VỰC BIỂU ĐỒ VÀ PHẦN TẤT TOÁN CẦN CHÚ Ý */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Cột Trái + Giữa: Biểu đồ doanh thu 7 ngày */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200 lg:col-span-2 flex flex-col justify-between">
              <div className="mb-4 flex justify-between items-center">
                <div>
                  <h3 className="font-bold text-gray-900 text-base flex items-center">
                    <TrendingUp className="w-5 h-5 mr-2 text-indigo-500" /> Xu
                    hướng doanh thu (7 ngày qua)
                  </h3>
                  <p className="text-xs text-gray-400">
                    Biểu đồ chỉ tính các đơn ở trạng thái "Hoàn thành"
                  </p>
                </div>
              </div>

              <div className="w-full h-72 pt-4">
                {stats.chartData && stats.chartData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart
                      data={stats.chartData}
                      margin={{ top: 10, right: 10, left: -10, bottom: 0 }}
                    >
                      <CartesianGrid
                        strokeDasharray="3 3"
                        vertical={false}
                        stroke="#f0f0f0"
                      />
                      <XAxis
                        dataKey="name"
                        tick={{ fontSize: 11, fill: "#6b7280" }}
                      />
                      <YAxis tick={{ fontSize: 11, fill: "#6b7280" }} />
                      <Tooltip
                        formatter={(value) => [
                          formatCurrency(value),
                          "Doanh thu",
                        ]}
                        contentStyle={{
                          backgroundColor: "#0f172a",
                          borderRadius: "12px",
                          color: "#fff",
                          fontSize: "12px",
                        }}
                      />
                      <Line
                        type="monotone"
                        dataKey="doanhThu"
                        stroke="#4f46e5"
                        strokeWidth={3}
                        activeDot={{ r: 6 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full flex items-center justify-center text-xs text-gray-400">
                    Chưa có dữ liệu doanh thu hoàn thành trong 7 ngày gần đây.
                  </div>
                )}
              </div>
            </div>

            {/* Cột Phải: Danh sách đơn hàng cần chú ý (Nhắc nhở trả đồ) */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200 flex flex-col">
              <h3 className="font-bold text-gray-900 text-base mb-1">
                🎯 Theo dõi trả hàng nhanh
              </h3>
              <p className="text-xs text-gray-500 mb-4">
                Các đơn "Đang thuê" xếp theo thứ tự hạn trả gần nhất
              </p>

              <div className="flex-1 overflow-y-auto space-y-3 max-h-[290px] pr-1">
                {stats.criticalOrders && stats.criticalOrders.length > 0 ? (
                  stats.criticalOrders.map((order) => {
                    const isOverdue =
                      new Date(order.endDate) < new Date().setHours(0, 0, 0, 0);
                    return (
                      <div
                        key={order._id}
                        className={`p-3.5 rounded-xl border transition-all flex flex-col justify-between space-y-2 ${
                          isOverdue
                            ? "bg-red-50/60 border-red-100 hover:bg-red-50"
                            : "bg-gray-50/70 border-gray-100 hover:bg-gray-50"
                        }`}
                      >
                        <div className="flex justify-between items-start">
                          <div>
                            <h4 className="font-bold text-xs text-gray-900">
                              {order.customerName}
                            </h4>
                            <p className="text-[11px] font-mono text-gray-400 mt-0.5">
                              #{order._id?.substring(18).toUpperCase()} -{" "}
                              {order.customerPhone}
                            </p>
                          </div>
                          <span
                            className={`text-[10px] px-2 py-0.5 rounded-md font-bold whitespace-nowrap ${
                              isOverdue
                                ? "bg-red-100 text-red-700"
                                : "bg-indigo-50 text-indigo-600 border border-indigo-100"
                            }`}
                          >
                            {isOverdue ? "Quá hạn trả" : "Đang thuê"}
                          </span>
                        </div>

                        <div className="flex justify-between items-center text-[11px] pt-1 border-t border-dashed border-gray-200/80">
                          <span className="text-gray-500">
                            Hạn trả:{" "}
                            <strong className="text-gray-700">
                              {formatDate(order.endDate)}
                            </strong>
                          </span>
                          <span className="font-bold text-indigo-600">
                            {formatCurrency(order.totalAmount)}
                          </span>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-center py-8 text-gray-400 space-y-2">
                    <span className="text-2xl">🎉</span>
                    <p className="text-xs">
                      Hiện tại không có đơn hàng nào đang thuê ngoài tiệm.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default AdminDashboard;
