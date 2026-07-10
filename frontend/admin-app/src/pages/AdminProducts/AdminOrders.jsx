// src/pages/Admin/AdminOrders.jsx
import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  EditFilled,
  DeleteOutlined,
  SearchOutlined,
  CheckCircleOutlined,
} from "@ant-design/icons";
import {
  fetchOrders,
  createOrder,
  clearOrderError,
  updateOrderDetails,
  deleteOrder,
} from "../../features/orderSlice";
import { toast } from "react-toastify";
import CreateOrderModal from "./components/CreateOrderModal";
import DeleteConfirmModal from "./components/DeleteConfirmModal";
import { fetchProducts } from "../../features/productSlice";
import OrderDetailModal from "./components/OrderDetailModal";

const AdminOrders = () => {
  const dispatch = useDispatch();
  const {
    items: orders,
    loading,
    error,
  } = useSelector((state) => state.orders);
  const { items: products } = useSelector(
    (state) => state.products || { items: [] },
  );

  const [isOpenCreateModal, setIsOpenCreateModal] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [modalStatus, setModalStatus] = useState("");
  const [currentDiscount, setCurrentDiscount] = useState(0);
  const [currentDeposit, setCurrentDeposit] = useState(0);

  // STATE: Phục vụ nghiệp vụ giặt ủi, hư hỏng khi tất toán đơn
  const [penaltyFee, setPenaltyFee] = useState(0);
  const [penaltyReason, setPenaltyReason] = useState("");

  const [isOpenDeleteModal, setIsOpenDeleteModal] = useState(false);
  const [orderIdToDelete, setOrderIdToDelete] = useState(null);

  const [viewingOrder, setViewingOrder] = useState(null);

  const [searchPhone, setSearchPhone] = useState("");
  const [activeTab, setActiveTab] = useState("Tất cả");

  // STATE MỚI: Phục vụ Custom Modal thay thế cho window.confirm khi Thu đồ nhanh
  const [isReturnModalOpen, setIsReturnModalOpen] = useState(false);
  const [orderToReturn, setOrderToReturn] = useState(null);

  useEffect(() => {
    dispatch(fetchOrders());
    dispatch(fetchProducts());
  }, [dispatch]);

  useEffect(() => {
    if (error) {
      toast.error(error);
      dispatch(clearOrderError());
    }
  }, [error, dispatch]);

  const formatCurrency = (value) => {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(value);
  };

  const formatDate = (dateString) => {
    if (!dateString) return "---";
    return new Date(dateString).toLocaleDateString("vi-VN");
  };

  const formatDateForInput = (dateString) => {
    if (!dateString) return "";
    return new Date(dateString).toISOString().substring(0, 10);
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case "Chờ duyệt":
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "Đã duyệt":
        return "bg-purple-100 text-purple-800 border-purple-200";
      case "Đang thuê":
        return "bg-blue-100 text-blue-800 border-blue-200";
      case "Đã trả đồ":
        return "bg-orange-100 text-orange-800 border-orange-200";
      case "Hoàn thành":
        return "bg-green-100 text-green-800 border-green-200";
      case "Đã hủy":
        return "bg-red-100 text-red-800 border-red-200";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const handleCreateOrderSubmit = async (newOrderData) => {
    try {
      await dispatch(createOrder(newOrderData)).unwrap();
      toast.success("Đã lập đơn hàng tại quầy thành công!");
      setIsOpenCreateModal(false);
      dispatch(fetchOrders());
      dispatch(fetchProducts());
    } catch (err) {
      toast.error(err || "Lỗi tạo đơn");
    }
  };

  const openDeleteModal = (orderId) => {
    setOrderIdToDelete(orderId);
    setIsOpenDeleteModal(true);
  };

  const handleConfirmDelete = async () => {
    try {
      await dispatch(deleteOrder(orderIdToDelete)).unwrap();
      toast.success("Xóa đơn hàng thành công!");
      setIsOpenDeleteModal(false);
      setOrderIdToDelete(null);
      dispatch(fetchOrders());
      dispatch(fetchProducts());
    } catch (err) {
      toast.error(err || "Không thể xóa đơn hàng");
    }
  };

  const handleUpdateOrderSubmit = async (e) => {
    e.preventDefault();
    try {
      const totalRentPrice =
        selectedOrder.products?.reduce(
          (sum, item) => sum + (item.price || 0) * (item.quantity || 1),
          0,
        ) || 0;

      const isCompleted = modalStatus === "Hoàn thành";
      const calculatedReturnedDeposit = Math.max(0, currentDeposit - Number(penaltyFee));

      const updatedData = {
        customerName: e.target.customerName.value,
        customerPhone: e.target.customerPhone.value,
        shippingAddress: e.target.shippingAddress.value,
        startDate: e.target.startDate.value,
        endDate: e.target.endDate.value,
        discount: Number(currentDiscount),
        deposit: Number(currentDeposit),
        status: modalStatus,
        penaltyFee: isCompleted ? Number(penaltyFee) : selectedOrder.penaltyFee || 0,
        penaltyReason: isCompleted ? penaltyReason : selectedOrder.penaltyReason || "",
        returnedDeposit: isCompleted ? calculatedReturnedDeposit : selectedOrder.returnedDeposit || 0,
        actualReturnDate: isCompleted ? new Date() : selectedOrder.actualReturnDate,
        totalAmount: totalRentPrice - Number(currentDiscount) + (isCompleted ? Number(penaltyFee) : selectedOrder.penaltyFee || 0),
      };

      await dispatch(
        updateOrderDetails({
          orderId: selectedOrder._id,
          orderData: updatedData,
        }),
      ).unwrap();

      toast.success(
        isCompleted
          ? "Đã tất toán đơn hàng, tính phí phạt và hoàn cọc thành công!"
          : "Cập nhật thông tin đơn hàng thành công!",
      );
      setSelectedOrder(null);
      dispatch(fetchOrders());
      dispatch(fetchProducts());
    } catch (err) {
      toast.error(err || "Không thể lưu thay đổi");
    }
  };

  const handleTriggerQuickReturn = (order) => {
    setOrderToReturn(order);
    setIsReturnModalOpen(true);
  };

  const handleConfirmQuickReturn = async () => {
    if (!orderToReturn) return;

    try {
      const updatedData = {
        customerName: orderToReturn.customerName,
        customerPhone: orderToReturn.customerPhone,
        shippingAddress: orderToReturn.shippingAddress,
        startDate: orderToReturn.startDate,
        endDate: orderToReturn.endDate,
        discount: orderToReturn.discount || 0,
        deposit: orderToReturn.deposit || 0,
        status: "Đã trả đồ",
      };

      await dispatch(
        updateOrderDetails({
          orderId: orderToReturn._id,
          orderData: updatedData,
        }),
      ).unwrap();

      toast.success(
        "Nhận trả đồ thành công! Sản phẩm đã hồi kho. Vui lòng kiểm tra tình trạng váy áo để hoàn cọc.",
      );
      setIsReturnModalOpen(false);
      setOrderToReturn(null);
      dispatch(fetchOrders());
      dispatch(fetchProducts());
    } catch (err) {
      toast.error(err || "Không thể xử lý trả đồ nhanh");
    }
  };

  const filteredOrders = orders.filter((order) => {
    const matchesPhone = order.customerPhone
      ? order.customerPhone
          .toLowerCase()
          .includes(searchPhone.trim().toLowerCase())
      : false;

    const matchesTab =
      activeTab === "Tất cả" ? true : order.status === activeTab;

    return matchesPhone && matchesTab;
  });

  const calculatedReturn = Math.max(0, currentDeposit - Number(penaltyFee));
  const customerOwesMore =
    Number(penaltyFee) > currentDeposit ? Number(penaltyFee) - currentDeposit : 0;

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
            href="/admin/products"
            className="flex items-center space-x-3 px-4 py-3 rounded-xl text-slate-400 hover:bg-slate-800 hover:text-white transition-all font-semibold"
          >
            <span>📦</span> <span>Quản lý sản phẩm</span>
          </a>
          <a
            href="/admin/orders"
            className="flex items-center space-x-3 px-4 py-3 rounded-xl bg-indigo-600 text-white font-semibold"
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

      {/* MAIN CONTENT CONTAINER */}
      <div className="flex-1 pl-64 flex flex-col">
        <header className="h-16 bg-white border-b border-gray-200 flex items-center px-8 sticky top-0 z-9 justify-between">
          <h1 className="text-lg font-bold text-gray-800">
            Hệ thống quản trị tiệm thuê
          </h1>
        </header>

        <nav className="p-8 flex-1">
          <div className="mb-6 flex justify-between items-center">
            <div>
              <h2 className="text-2xl font-black text-gray-900">
                Danh Sách Đơn Thuê Đồ
              </h2>
              <p className="text-sm text-gray-500">
                Dữ liệu đơn online tự động đổ về hoặc thêm đơn trực tiếp tại tiệm
              </p>
            </div>
            <button
              onClick={() => setIsOpenCreateModal(true)}
              className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold rounded-xl shadow-md transition-all flex items-center space-x-2 cursor-pointer"
            >
              <span>Tạo đơn tại quầy</span>
            </button>
          </div>

          {/* FILTER SEARCH BARS */}
          <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-sm mb-6 space-y-4">
            <div className="max-w-md">
              <div className="relative rounded-xl shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                  <SearchOutlined />
                </div>
                <input
                  type="text"
                  placeholder="Tìm kiếm nhanh qua số điện thoại khách hàng..."
                  value={searchPhone}
                  onChange={(e) => setSearchPhone(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 text-sm text-gray-800 bg-white"
                />
                {searchPhone && (
                  <button
                    onClick={() => setSearchPhone("")}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600 font-bold"
                  >
                    &times;
                  </button>
                )}
              </div>
            </div>

            <div className="flex flex-wrap gap-2 border-t pt-3">
              {[
                "Tất cả",
                "Chờ duyệt",
                "Đã duyệt",
                "Đang thuê",
                "Đã trả đồ",
                "Hoàn thành",
                "Đã hủy",
              ].map((tab) => {
                const count = orders.filter((o) =>
                  tab === "Tất cả" ? true : o.status === tab,
                ).length;
                return (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`px-4 py-1.5 rounded-xl text-xs font-bold transition-all border cursor-pointer ${
                      activeTab === tab
                        ? "bg-slate-900 text-white border-slate-900 shadow-sm"
                        : "bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100"
                    }`}
                  >
                    {tab} ({count})
                  </button>
                );
              })}
            </div>
          </div>

          {/* TABLE AREA */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left table-auto">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-200 text-xs font-semibold text-gray-600 uppercase">
                    <th className="px-6 py-4">Mã đơn</th>
                    <th className="px-6 py-4">Khách hàng</th>
                    <th className="px-6 py-4">Ngày thuê</th>
                    <th className="px-6 py-4">Hẹn trả</th>
                    <th className="px-6 py-4 text-amber-600">Tiền cọc</th>
                    <th className="px-6 py-4">Tổng thu</th>
                    <th className="px-6 py-4 text-center">Trạng thái</th>
                    <th className="px-6 py-4 text-center">Hành động</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 text-sm">
                  {loading ? (
                    <tr>
                      <td
                        colSpan="8"
                        className="text-center py-8 font-medium text-gray-500"
                      >
                        Đang tải danh sách...
                      </td>
                    </tr>
                  ) : filteredOrders.length === 0 ? (
                    <tr>
                      <td
                        colSpan="8"
                        className="text-center py-8 font-medium text-gray-500"
                      >
                        {searchPhone
                          ? `Không tìm thấy đơn hàng nào khớp với SĐT: "${searchPhone}"`
                          : `Không có đơn hàng nào ở trạng thái "${activeTab}".`}
                      </td>
                    </tr>
                  ) : (
                    filteredOrders.map((order) => (
                      <tr key={order._id} className="hover:bg-slate-50/70">
                        <td className="px-6 py-4 font-mono font-bold text-indigo-600 whitespace-nowrap">
                          #{order._id?.substring(18).toUpperCase()}
                        </td>
                        <td className="px-6 py-4">
                          <div className="font-semibold text-gray-950">
                            {order.customerName}
                          </div>
                          <div className="text-xs text-gray-500">
                            {order.customerPhone}
                          </div>
                        </td>
                        <td className="px-6 py-4 text-gray-600 whitespace-nowrap">
                          {formatDate(order.startDate)}
                        </td>
                        <td className="px-6 py-4 text-gray-600 whitespace-nowrap">
                          {formatDate(order.endDate)}
                        </td>
                        <td className="px-6 py-4 font-semibold text-amber-600 whitespace-nowrap">
                          {formatCurrency(order.deposit || 0)}
                        </td>
                        <td className="px-6 py-4 font-bold text-emerald-600 whitespace-nowrap">
                          {formatCurrency(order.totalAmount)}
                        </td>
                        <td className="px-6 py-4 text-center whitespace-nowrap">
                          <span
                            className={`inline-block whitespace-nowrap px-2.5 py-1 text-xs font-semibold rounded-full border ${getStatusBadge(order.status)}`}
                          >
                            {order.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-center whitespace-nowrap">
                          <div className="flex items-center justify-center gap-2">
                            {order.status === "Đang thuê" && (
                              <button
                                onClick={() => handleTriggerQuickReturn(order)}
                                title="Xác nhận nhận trả đồ (Hồi kho)"
                                className="px-2.5 py-1 bg-emerald-50 text-emerald-600 hover:bg-emerald-600 hover:text-white font-bold rounded-lg text-xs transition-all border border-emerald-200 cursor-pointer flex items-center whitespace-nowrap"
                              >
                                <CheckCircleOutlined className="mr-1" /> Thu đồ
                              </button>
                            )}

                            <button
                              onClick={() => setViewingOrder(order)}
                              className="px-2.5 py-1 bg-blue-50 text-blue-600 hover:bg-blue-100 font-semibold rounded-lg text-xs transition-all border border-blue-100 cursor-pointer flex items-center justify-center"
                            >
                              👁️
                            </button>
                            <button
                              onClick={() => {
                                setSelectedOrder(order);
                                setModalStatus(order.status);
                                setCurrentDiscount(order.discount || 0);
                                setCurrentDeposit(order.deposit || 0);
                                setPenaltyFee(order.penaltyFee || 0);
                                setPenaltyReason(order.penaltyReason || "");
                              }}
                              className="px-2.5 py-1 bg-slate-100 hover:bg-indigo-50 hover:text-indigo-600 font-semibold rounded-lg text-xs transition-all border cursor-pointer flex items-center justify-center"
                            >
                              <EditFilled />
                            </button>
                            <button
                              onClick={() => openDeleteModal(order._id)}
                              className="px-2.5 py-1 bg-red-50 hover:bg-red-100 text-red-600 font-semibold rounded-lg text-xs transition-all border border-red-100 cursor-pointer flex items-center justify-center"
                            >
                              <DeleteOutlined />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </nav>
      </div>

      {/* MODALS CON */}
      <CreateOrderModal
        isOpen={isOpenCreateModal}
        onClose={() => setIsOpenCreateModal(false)}
        onCreate={handleCreateOrderSubmit}
        availableProducts={products}
      />

      <DeleteConfirmModal
        isOpen={isOpenDeleteModal}
        onClose={() => {
          setIsOpenDeleteModal(false);
          setOrderIdToDelete(null);
        }}
        onConfirm={handleConfirmDelete}
        title="Xóa Đơn Hàng"
        message="Bạn có chắc chắn muốn xóa hẳn đơn hàng này khỏi hệ thống không? Hành động này không thể hoàn tác."
      />

      <OrderDetailModal
        order={viewingOrder}
        onClose={() => setViewingOrder(null)}
        formatDate={formatDate}
        formatCurrency={formatCurrency}
        getStatusBadge={getStatusBadge}
      />

      {/* QUICK RETURN MODAL */}
      {isReturnModalOpen && (
        <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-sm flex justify-center items-center z-50 p-4 transition-all">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6 border border-gray-100 transform scale-100 transition-all duration-200">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-50 mb-4 border border-amber-100">
              <span className="text-xl text-amber-500">📥</span>
            </div>
            <h3 className="text-base font-bold text-gray-900 text-center mb-2">
              Xác nhận nhận lại trang phục
            </h3>
            <p className="text-xs text-gray-500 text-center leading-relaxed px-2">
              Xác nhận nhận lại trang phục đơn hàng{" "}
              <span className="font-mono font-bold text-indigo-600 bg-indigo-50 px-1.5 py-0.5 rounded">
                #{orderToReturn?._id?.substring(18).toUpperCase()}
              </span>
              ? Đơn hàng sẽ chuyển sang trạng thái{" "}
              <span className="font-semibold text-amber-600">"Đã trả đồ"</span> để kiểm tra giặt ủi & xử lý hoàn cọc.
            </p>
            <div className="flex justify-center space-x-3 mt-6">
              <button
                type="button"
                onClick={() => {
                  setIsReturnModalOpen(false);
                  setOrderToReturn(null);
                }}
                className="flex-1 px-4 py-2 bg-gray-100 text-gray-700 text-xs font-bold rounded-xl hover:bg-gray-200 transition-all text-center cursor-pointer"
              >
                Huỷ
              </button>
              <button
                type="button"
                onClick={handleConfirmQuickReturn}
                className="flex-1 px-4 py-2 bg-indigo-600 text-white text-xs font-bold rounded-xl hover:bg-indigo-700 transition-all shadow-md text-center cursor-pointer"
              >
                OK
              </button>
            </div>
          </div>
        </div>
      )}

      {/* EDIT & FINAL SETTLEMENT MODAL */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl border max-h-[90vh] overflow-y-auto">
            <div className="p-5 border-b flex justify-between items-center sticky top-0 bg-white z-10">
              <h3 className="text-lg font-black text-gray-900 uppercase">
                🛠️ Sửa & Tất Toán Đơn #{selectedOrder._id?.substring(18).toUpperCase()}
              </h3>
              <button
                onClick={() => setSelectedOrder(null)}
                className="text-gray-400 text-2xl font-bold outline-none hover:text-gray-600"
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleUpdateOrderSubmit} className="p-6 space-y-4 text-sm">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    Tên khách hàng
                  </label>
                  <input
                    type="text"
                    name="customerName"
                    defaultValue={selectedOrder.customerName}
                    className="w-full px-3 py-2 border rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 text-gray-800"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    Số điện thoại
                  </label>
                  <input
                    type="text"
                    name="customerPhone"
                    defaultValue={selectedOrder.customerPhone}
                    className="w-full px-3 py-2 border rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 text-gray-800"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Địa chỉ nhận đồ
                </label>
                <input
                  type="text"
                  name="shippingAddress"
                  defaultValue={selectedOrder.shippingAddress}
                  className="w-full px-3 py-2 border rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 text-gray-800"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    Ngày nhận đồ
                  </label>
                  <input
                    type="date"
                    name="startDate"
                    defaultValue={formatDateForInput(selectedOrder.startDate)}
                    className="w-full px-3 py-2 border rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 text-gray-800"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    Ngày hẹn trả đồ
                  </label>
                  <input
                    type="date"
                    name="endDate"
                    defaultValue={formatDateForInput(selectedOrder.endDate)}
                    className="w-full px-3 py-2 border rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 text-gray-800"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-2 uppercase tracking-wider">
                  Trang phục thuê:
                </label>
                <div className="max-h-32 overflow-y-auto space-y-2">
                  {selectedOrder.products?.map((item, index) => (
                    <div
                      key={index}
                      className="flex justify-between items-center text-xs p-2.5 bg-gray-50 rounded-xl border border-gray-100"
                    >
                      <div>
                        <p className="font-semibold text-gray-800">
                          {item.product?.name || "Mẫu áo dài đã xóa"}
                        </p>
                        <p className="text-gray-500">
                          Size: {item.size} | Số lượng: {item.quantity || 1}
                        </p>
                      </div>
                      <p className="font-bold text-gray-900">
                        {formatCurrency(item.price)}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 border-t pt-4 items-end bg-gray-50 p-3 rounded-xl">
                <div>
                  <label className="block text-xs font-bold text-red-600 mb-1">
                    Giảm giá / Bớt (VND)
                  </label>
                  <input
                    type="number"
                    name="discount"
                    value={currentDiscount}
                    onChange={(e) => setCurrentDiscount(Number(e.target.value || 0))}
                    className="w-full px-3 py-2 border border-red-200 rounded-xl outline-none focus:ring-2 focus:ring-red-500 font-semibold text-red-600 bg-white"
                    min="0"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-amber-600 mb-1">
                    Tiền đặt cọc (VND)
                  </label>
                  <input
                    type="number"
                    name="deposit"
                    value={currentDeposit}
                    onChange={(e) => setCurrentDeposit(Number(e.target.value || 0))}
                    className="w-full px-3 py-2 border border-amber-200 rounded-xl outline-none focus:ring-2 focus:ring-amber-500 font-semibold text-amber-600 bg-white"
                    min="0"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-emerald-700 mb-1">
                    Tổng thu gốc
                  </label>
                  <input
                    type="text"
                    value={formatCurrency(
                      Math.max(
                        0,
                        (selectedOrder.products?.reduce(
                          (sum, item) => sum + (item.price || 0) * (item.quantity || 1),
                          0,
                        ) || 0) - currentDiscount,
                      ),
                    )}
                    className="w-full px-3 py-2 border border-emerald-200 bg-emerald-50/50 rounded-xl outline-none font-bold text-gray-700 cursor-not-allowed"
                    disabled
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-indigo-700 mb-1">
                    Trạng thái đơn hàng:
                  </label>
                  <select
                    value={modalStatus}
                    onChange={(e) => setModalStatus(e.target.value)}
                    className="w-full px-3 py-2 border border-indigo-200 rounded-xl bg-white font-semibold text-gray-800 outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="Chờ duyệt">Chờ duyệt</option>
                    <option value="Đã duyệt">Đã duyệt</option>
                    <option value="Đang thuê">Đang thuê</option>
                    <option value="Đã trả đồ">Đã trả đồ</option>
                    <option value="Hoàn thành">Hoàn thành đơn</option>
                    <option value="Đã hủy">Đã hủy đơn</option>
                  </select>
                </div>
              </div>

              {/* SECTION TIỀN PHẠT / HOÀN CỌC KHI CHỌN HOÀN THÀNH */}
              {modalStatus === "Hoàn thành" && (
                <div className="border border-orange-200 bg-orange-50/40 p-4 rounded-xl space-y-3 animate-fadeIn">
                  <h4 className="text-xs font-bold text-orange-800 uppercase tracking-wide flex items-center">
                    ⚠️ Thủ tục trả cọc & Kiểm tra tình trạng đồ khi trả
                  </h4>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1">
                        Phí phát sinh / Tiền phạt (Hư hại, giặt bẩn, trễ hạn)
                      </label>
                      <input
                        type="number"
                        value={penaltyFee}
                        onChange={(e) => setPenaltyFee(Number(e.target.value || 0))}
                        className="w-full px-3 py-2 border border-orange-300 bg-white rounded-xl outline-none focus:ring-2 focus:ring-orange-500 font-bold text-orange-700"
                        min="0"
                        placeholder="Nếu không phạt nhập 0"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1">
                        Lý do phạt / Ghi chú tình trạng đồ hư hại
                      </label>
                      <input
                        type="text"
                        value={penaltyReason}
                        onChange={(e) => setPenaltyReason(e.target.value)}
                        className="w-full px-3 py-2 border border-orange-300 bg-white rounded-xl outline-none focus:ring-2 focus:ring-orange-500 text-gray-800"
                        placeholder="Ví dụ: Rách tà áo, trễ 2 ngày..."
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 pt-2 border-t border-orange-200/60 text-xs">
                    <div className="p-3 bg-green-50 rounded-xl border border-green-100 flex flex-col justify-center">
                      <span className="text-gray-600 font-medium">Tiền cọc trả lại khách:</span>
                      <span className="text-lg font-black text-green-700 mt-0.5">
                        {formatCurrency(calculatedReturn)}
                      </span>
                    </div>
                    <div className="p-3 bg-red-50 rounded-xl border border-red-100 flex flex-col justify-center">
                      <span className="text-gray-600 font-medium">Khách phải trả thêm (nếu phạt vượt cọc):</span>
                      <span className="text-lg font-black text-red-700 mt-0.5">
                        {formatCurrency(customerOwesMore)}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* ACTION FOOTER BUTTONS */}
              <div className="flex justify-end space-x-3 border-t pt-4">
                <button
                  type="button"
                  onClick={() => setSelectedOrder(null)}
                  className="px-5 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold rounded-xl transition-all cursor-pointer"
                >
                  Đóng
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-md transition-all cursor-pointer"
                >
                  {modalStatus === "Hoàn thành" ? "Lưu & Tất toán đơn" : "Cập nhật đơn hàng"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminOrders;