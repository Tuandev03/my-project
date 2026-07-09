// src/pages/Admin/components/CreateOrderModal.jsx
import React, { useState, useEffect } from "react";
import { toast } from "react-toastify";

const CreateOrderModal = ({ isOpen, onClose, onCreate, availableProducts }) => {
  // 1. Khai báo các State lưu trữ thông tin Form đặt thuê tại quầy
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [shippingAddress, setShippingAddress] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [selectedProducts, setSelectedProducts] = useState([]); // Mảng các đồ khách chọn thuê

  // State quản lý số tiền giảm giá (Discount) của đơn hàng
  const [discount, setDiscount] = useState("");

  // ⭐ STATE MỚI: Quản lý số tiền đặt cọc (Deposit) của đơn hàng
  const [deposit, setDeposit] = useState("");

  // State phục vụ bộ lọc Danh mục (Category) lấy động từ dữ liệu Sản phẩm
  const [selectedCategory, setSelectedCategory] = useState("");

  // State hỗ trợ chọn nhanh 1 sản phẩm trước khi đưa vào danh sách chính
  const [currentProductId, setCurrentProductId] = useState("");
  const [currentSize, setCurrentSize] = useState("");
  const [currentQuantity, setCurrentQuantity] = useState(1);

  // TỰ ĐỘNG TRÍCH XUẤT DANH MỤC THỰC TẾ TỪ ADMIN PRODUCT (DỮ LIỆU TRONG KHO)
  const categoriesList = availableProducts
    ? [
        ...new Set(
          availableProducts.map((product) => product.category).filter(Boolean),
        ),
      ]
    : [];

  // Hàm hỗ trợ ép kiểu số an toàn tuyệt đối chống lỗi NaN
  const safeParseNumber = (value) => {
    if (value === null || value === undefined) return 0;
    if (typeof value === "number") return value;
    const cleanedValue = String(value).replace(/[^0-9]/g, "");
    const parsed = parseInt(cleanedValue, 10);
    return isNaN(parsed) ? 0 : parsed;
  };

  // 🛠️ HÀM TÍNH SỐ LƯỢNG CÒN LẠI TRONG KHO CỦA MỘT SIZE CỤ THỂ
  const getAvailableStock = (product, sizeName) => {
    if (!product || !product.sizes) return 0;
    const sizeInfo = product.sizes.find((s) => s.size === sizeName);
    if (!sizeInfo) return 0;

    // Số lượng sẵn có = Tổng kho nhập về - Số lượng đang được thuê
    const total = Number(sizeInfo.totalStock || 0);
    const rented = Number(sizeInfo.rentedCount || 0);

    // Trừ thêm số lượng của chính mẫu này + size này đã được bấm nằm chờ ở danh sách đơn bên dưới (nếu có)
    const alreadyInCart = selectedProducts
      .filter((item) => item.product === product._id && item.size === sizeName)
      .reduce((sum, item) => sum + item.quantity, 0);

    return Math.max(0, total - rented - alreadyInCart);
  };

  // 2. HÀM LÀM SẠCH (RESET) TOÀN BỘ DỮ LIỆU FORM KHI ĐÓNG/HUỶ MODAL
  const handleResetForm = () => {
    setCustomerName("");
    setCustomerPhone("");
    setShippingAddress("");
    setStartDate("");
    setEndDate("");
    setSelectedProducts([]);
    setDiscount(""); // Reset số tiền giảm giá
    setDeposit(""); // ⭐ Reset số tiền đặt cọc
    setSelectedCategory(""); // Reset bộ lọc danh mục về mặc định
    setCurrentProductId("");
    setCurrentSize("");
    setCurrentQuantity(1);
  };

  // Theo dõi trạng thái đóng/mở Modal: Nếu đóng thì xóa dữ liệu
  useEffect(() => {
    if (!isOpen) {
      handleResetForm();
    }
  }, [isOpen]);

  // Hàm xử lý khi chủ động nhấn nút X hoặc nút Hủy bỏ
  const handleCloseModal = () => {
    handleResetForm();
    onClose();
  };

  // 🛠️ CẬP NHẬT LOGIC LỌC: Sản phẩm hợp lệ là sản phẩm thuộc danh mục và có ít nhất 1 size còn hàng trong kho
  const filteredProducts = availableProducts?.filter((product) => {
    const matchesCategory = selectedCategory
      ? product.category === selectedCategory
      : true;

    const hasStockLeft = product.sizes?.some((s) => {
      const available = Number(s.totalStock || 0) - Number(s.rentedCount || 0);
      return available > 0;
    });

    return matchesCategory && hasStockLeft;
  });

  // Tìm thông tin chi tiết của sản phẩm đang được chọn hiện tại ở Dropdown (nếu có)
  const currentSelectedProduct = availableProducts?.find(
    (p) => p._id === currentProductId,
  );

  // 🛠️ CẬP NHẬT LOGIC SIZE MẶC ĐỊNH: Tự động chọn size đầu tiên còn hàng trong kho của mẫu đó
  useEffect(() => {
    if (currentSelectedProduct && currentSelectedProduct.sizes?.length > 0) {
      const firstInStockSize = currentSelectedProduct.sizes.find((s) => {
        const stock = getAvailableStock(currentSelectedProduct, s.size);
        return stock > 0;
      });
      setCurrentSize(firstInStockSize ? firstInStockSize.size : "");
    } else {
      setCurrentSize("");
    }
    setCurrentQuantity(1); // Trả số lượng nhập về 1 khi đổi mẫu áo khác
  }, [currentProductId, availableProducts]);

  // Khi nhân viên đổi bộ lọc danh mục, lập tức reset sản phẩm đang chọn dở để tránh lỗi bất đồng bộ
  useEffect(() => {
    setCurrentProductId("");
    setCurrentSize("");
  }, [selectedCategory]);

  // 3. HÀM THÊM TRANG PHỤC VÀO DANH SÁCH CHỜ ĐƠN
  const handleAddProduct = () => {
    if (!currentProductId) {
      toast.error("Vui lòng chọn một mẫu áo dài!");
      return;
    }

    if (!currentSize) {
      toast.error(
        "Mẫu trang phục này không có sẵn kích cỡ hợp lệ hoặc đã hết sạch hàng!",
      );
      return;
    }

    const qtyToRent = Number(currentQuantity);
    if (qtyToRent <= 0) {
      toast.error("Số lượng thuê phải lớn hơn 0!");
      return;
    }

    if (!currentSelectedProduct) {
      toast.error("Không tìm thấy thông tin trang phục này trên hệ thống!");
      return;
    }

    // 🛠️ KIỂM TRA NGĂN CHẶN THUÊ QUÁ SỐ LƯỢNG THỰC TẾ ĐANG CÓ TRONG KHO
    const availableInStock = getAvailableStock(
      currentSelectedProduct,
      currentSize,
    );
    if (qtyToRent > availableInStock) {
      toast.error(
        `Không đủ hàng! Size ${currentSize} của mẫu này hiện tại chỉ còn lại ${availableInStock} cái khả dụng.`,
      );
      return;
    }

    const rawPrice =
      currentSelectedProduct.pricePerDay !== undefined
        ? currentSelectedProduct.pricePerDay
        : currentSelectedProduct.price;
    const validPrice = safeParseNumber(rawPrice);

    const existingIndex = selectedProducts.findIndex(
      (item) => item.product === currentProductId && item.size === currentSize,
    );

    if (existingIndex !== -1) {
      const updated = [...selectedProducts];
      updated[existingIndex].quantity += qtyToRent;
      setSelectedProducts(updated);
    } else {
      setSelectedProducts([
        ...selectedProducts,
        {
          product: currentProductId,
          name: currentSelectedProduct.name,
          size: currentSize,
          quantity: qtyToRent,
          price: validPrice,
        },
      ]);
    }

    toast.success(
      `Đã thêm "${currentSelectedProduct.name}" (Size ${currentSize} x${qtyToRent}) vào danh sách!`,
    );

    setCurrentProductId("");
    setCurrentSize("");
    setCurrentQuantity(1);
  };

  const handleRemoveProduct = (indexToRemove) => {
    setSelectedProducts(
      selectedProducts.filter((_, idx) => idx !== indexToRemove),
    );
  };

  // 4. LOGIC TỰ ĐỘNG TÍNH TỔNG TIỀN ĐƠN HÀNG
  // ⭐ Công thức đồng bộ: Tổng tiền cuối = Tổng tiền sản phẩm - Giảm giá + Tiền đặt cọc
  const calculateTotalAmount = () => {
    const totalProductsPrice = selectedProducts.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0,
    );
    const parsedDiscount = safeParseNumber(discount);
    const parsedDeposit = safeParseNumber(deposit);

    const finalAmount = totalProductsPrice - parsedDiscount + parsedDeposit;
    return finalAmount < 0 ? 0 : finalAmount;
  };

  // Định dạng hiển thị tiền tệ VND trực quan ổn định
  const formatCurrency = (value) => {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(value);
  };

  // 5. GỬI DỮ LIỆU LÊN HỆ THỐNG BACKEND
  const handleSubmit = (e) => {
    e.preventDefault();

    if (selectedProducts.length === 0) {
      toast.error(
        "Vui lòng click nút 'Thêm vào đơn' để chọn ít nhất 1 trang phục cho đơn thuê!",
      );
      return;
    }

    // Chuẩn hóa cấu trúc object gửi đi khớp 100% với Schema của Database Đơn Hàng mới
    const orderData = {
      customerName,
      customerPhone,
      shippingAddress: shippingAddress.trim() || "Nhận tại cửa hàng",
      startDate,
      endDate,
      products: selectedProducts.map((p) => ({
        product: p.product,
        size: p.size,
        quantity: p.quantity,
        price: p.price,
      })),
      discount: safeParseNumber(discount), // Gửi số tiền giảm giá lên backend
      deposit: safeParseNumber(deposit), // ⭐ Gửi thêm trường tiền đặt cọc lên backend
      totalAmount: calculateTotalAmount(),
      status: "Đã duyệt", // Lập tại quầy mặc định duyệt luôn để giữ kho xuất kho
    };

    onCreate(orderData);
  };

  if (!isOpen) return null;

  // Tính số lượng tối đa có thể nhập cho ô input quantity dựa trên size đang chọn hiện tại
  const maxQtyAllowed =
    currentSelectedProduct && currentSize
      ? getAvailableStock(currentSelectedProduct, currentSize)
      : 1;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl flex flex-col max-h-[90vh]">
        {/* HEADER MODAL */}
        <div className="p-5 border-b flex justify-between items-center sticky top-0 bg-white z-10">
          <h3 className="text-lg font-black text-gray-900 uppercase tracking-wide flex items-center gap-2">
            📝 Lập Đơn Hàng Mới Tại Quầy
          </h3>
          <button
            type="button"
            onClick={handleCloseModal}
            className="text-gray-400 text-2xl font-bold outline-none hover:text-gray-600 transition-colors"
          >
            &times;
          </button>
        </div>

        {/* THÂN FORM */}
        <form
          onSubmit={handleSubmit}
          className="p-6 space-y-4 overflow-y-auto flex-1 text-sm"
        >
          {/* Hàng 1: Thông tin khách hàng */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1 uppercase tracking-wider">
                Tên khách hàng
              </label>
              <input
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="w-full px-3 py-2 border rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 text-gray-800"
                placeholder="Nhập họ và tên khách hàng"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1 uppercase tracking-wider">
                Số điện thoại
              </label>
              <input
                type="text"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                className="w-full px-3 py-2 border rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 text-gray-800"
                placeholder="Nhập số điện thoại"
                required
              />
            </div>
          </div>

          {/* Hàng 2: Địa chỉ giao nhận */}
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1 uppercase tracking-wider">
              Địa chỉ nhận đồ (Bỏ trống nếu nhận tại quầy)
            </label>
            <input
              type="text"
              value={shippingAddress}
              onChange={(e) => setShippingAddress(e.target.value)}
              className="w-full px-3 py-2 border rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 text-gray-800"
              placeholder="Địa chỉ nhà cụ thể để ship trang phục (hoặc bỏ trống nếu nhận tại cửa hàng)"
            />
          </div>

          {/* Hàng 3: Thời gian thuê hẹn trả đồ */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1 uppercase tracking-wider">
                Ngày bắt đầu thuê
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-3 py-2 border rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 text-gray-800 font-medium"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1 uppercase tracking-wider">
                Ngày hẹn trả đồ
              </label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full px-3 py-2 border rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 text-gray-800 font-medium"
                required
              />
            </div>
          </div>

          {/* BẢNG CHỌN VÀ THÊM TRANG PHỤC */}
          <div className="bg-slate-50 p-4 rounded-xl border border-gray-200 space-y-3">
            <h4 className="font-bold text-xs uppercase tracking-wider text-indigo-700 flex items-center gap-1">
              👗 Lựa chọn trang phục thuê:
            </h4>

            <div className="space-y-3">
              <div className="grid grid-cols-12 gap-2">
                <div className="col-span-5">
                  <label className="block text-[11px] font-bold text-gray-500 mb-1">
                    Lọc theo Danh mục
                  </label>
                  <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    className="w-full px-2 py-2 border rounded-lg bg-white outline-none focus:border-indigo-500 text-gray-800 font-bold"
                  >
                    <option value="">-- Tất cả danh mục --</option>
                    {categoriesList.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="col-span-7">
                  <label className="block text-[11px] font-bold text-gray-500 mb-1">
                    Mẫu áo dài trong kho
                  </label>
                  <select
                    value={currentProductId}
                    onChange={(e) => setCurrentProductId(e.target.value)}
                    className="w-full px-2 py-2 border rounded-lg bg-white outline-none focus:border-indigo-500 text-gray-800 font-medium"
                  >
                    <option value="">
                      -- Chọn mẫu áo dài ({filteredProducts?.length || 0} mẫu
                      sẵn có) --
                    </option>
                    {filteredProducts?.map((product) => {
                      const displayPrice =
                        product.pricePerDay !== undefined
                          ? product.pricePerDay
                          : product.price;
                      return (
                        <option key={product._id} value={product._id}>
                          {product.name} (
                          {product._id?.substring(18).toUpperCase()}) -{" "}
                          {safeParseNumber(displayPrice).toLocaleString(
                            "vi-VN",
                          )}
                          đ
                        </option>
                      );
                    })}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-12 gap-2 items-end">
                {/* SỬA LẠI KHU VỰC HIỂN THỊ SIZE KÈM SỐ LƯỢNG TỒN KHẢ DỤNG */}
                <div className="col-span-5">
                  <label className="block text-[11px] font-bold text-gray-500 mb-1">
                    Size & Trạng thái kho
                  </label>
                  <select
                    value={currentSize}
                    onChange={(e) => setCurrentSize(e.target.value)}
                    className="w-full px-2 py-2 border rounded-lg bg-white outline-none focus:border-indigo-500 font-semibold text-gray-800"
                    disabled={!currentProductId}
                  >
                    <option value="">-- Chọn size --</option>
                    {currentSelectedProduct &&
                      currentSelectedProduct.sizes?.map((s) => {
                        const available = getAvailableStock(
                          currentSelectedProduct,
                          s.size,
                        );
                        const isOutOfStock = available <= 0;

                        return (
                          <option
                            key={s.size}
                            value={s.size}
                            disabled={isOutOfStock}
                          >
                            Size {s.size}{" "}
                            {isOutOfStock
                              ? "(Hết hàng)"
                              : `(Còn ${available} cái)`}
                          </option>
                        );
                      })}
                  </select>
                </div>

                {/* GIỚI HẠN SỐ LƯỢNG KHÔNG ĐƯỢC NHẬP LỚN HƠN SỐ ĐANG CÓ TRONG KHO */}
                <div className="col-span-3">
                  <label className="block text-[11px] font-bold text-gray-500 mb-1">
                    SL thuê
                  </label>
                  <input
                    type="number"
                    min="1"
                    max={maxQtyAllowed}
                    value={currentQuantity}
                    onChange={(e) => {
                      let val = parseInt(e.target.value, 10) || 1;
                      if (val > maxQtyAllowed) val = maxQtyAllowed;
                      if (val < 1) val = 1;
                      setCurrentQuantity(val);
                    }}
                    disabled={!currentSize}
                    className="w-full px-2 py-2 border rounded-lg outline-none focus:border-indigo-500 font-bold text-center text-gray-800 bg-white"
                  />
                </div>

                <div className="col-span-4">
                  <button
                    type="button"
                    onClick={handleAddProduct}
                    className="w-full py-2 bg-indigo-600 text-white rounded-lg font-bold hover:bg-indigo-700 transition-all text-xs active:scale-[0.98]"
                  >
                    Thêm vào đơn
                  </button>
                </div>
              </div>
            </div>

            {selectedProducts.length > 0 ? (
              <div className="mt-3 bg-white border border-gray-200 rounded-xl divide-y overflow-hidden shadow-sm">
                {selectedProducts.map((item, idx) => (
                  <div
                    key={idx}
                    className="p-3 flex justify-between items-center hover:bg-gray-50/50 transition-colors"
                  >
                    <div className="flex items-center space-x-2">
                      <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                      <div>
                        <span className="font-bold text-gray-800">
                          {item.name}
                        </span>
                        <span className="ml-2.5 px-2 py-0.5 bg-indigo-50 border border-indigo-100 rounded text-indigo-700 font-bold text-[11px]">
                          SIZE: {item.size}
                        </span>
                        <span className="ml-3 text-gray-500 font-medium">
                          Số lượng: x{item.quantity}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center space-x-4">
                      <span className="font-black text-emerald-600">
                        {formatCurrency(item.price * item.quantity)}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemoveProduct(idx)}
                        className="text-red-400 font-bold hover:text-red-600 text-lg outline-none transition-colors px-1"
                        title="Xóa trang phục này"
                      >
                        &times;
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-gray-400 italic text-center py-2">
                Chưa có trang phục nào được chọn. Hãy chọn mẫu áo dài phía trên
                và nhấn "Thêm vào đơn".
              </p>
            )}
          </div>

          {/* ⭐ ĐÃ CẬP NHẬT: KHU VỰC NHẬP GIẢM GIÁ & TIỀN CỌC SONG SONG */}
          <div className="grid grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl border border-gray-200">
            {/* Ô nhập Giảm giá */}
            <div>
              <label className="block text-xs font-bold text-red-700 mb-1 uppercase tracking-wider">
                Giảm giá trực tiếp (VND)
              </label>
              <input
                type="text"
                value={discount}
                onChange={(e) => {
                  const cleanValue = e.target.value.replace(/[^0-9]/g, "");
                  setDiscount(cleanValue);
                }}
                className="w-full px-3 py-2 bg-white border border-red-200 rounded-xl outline-none focus:ring-2 focus:ring-red-500 text-red-600 font-bold"
                placeholder="Nhập số tiền giảm (vd: 50000)"
              />
              <span className="block text-[11px] text-red-500 italic font-medium mt-1">
                Giảm trừ: -{formatCurrency(safeParseNumber(discount))}
              </span>
            </div>

            {/* ⭐ Ô nhập Tiền đặt cọc mới thêm */}
            <div>
              <label className="block text-xs font-bold text-amber-800 mb-1 uppercase tracking-wider">
                Tiền đặt cọc trước (VND)
              </label>
              <input
                type="text"
                value={deposit}
                onChange={(e) => {
                  const cleanValue = e.target.value.replace(/[^0-9]/g, "");
                  setDeposit(cleanValue);
                }}
                className="w-full px-3 py-2 bg-white border border-amber-200 rounded-xl outline-none focus:ring-2 focus:ring-amber-500 text-amber-700 font-bold"
                placeholder="Nhập số tiền cọc (vd: 200000)"
              />
              <span className="block text-[11px] text-amber-600 italic font-medium mt-1">
                Nhận cọc: +{formatCurrency(safeParseNumber(deposit))}
              </span>
            </div>
          </div>

          {/* DÒNG THỐNG KÊ TỔNG CHI PHÍ THÀNH TIỀN */}
          <div className="pt-3 border-t flex justify-between items-center">
            <div>
              <span className="font-bold text-gray-700 uppercase tracking-wide text-xs">
                Tổng chi phí thanh toán đơn:
              </span>
              <span className="text-[10px] text-gray-400 block italic">
                (= Tổng tiền thuê - Giảm giá + Tiền cọc)
              </span>
            </div>
            <span className="text-xl font-black text-emerald-600 tracking-tight">
              {formatCurrency(calculateTotalAmount())}
            </span>
          </div>

          {/* FOOTER ĐIỀU HƯỚNG MODAL */}
          <div className="pt-4 border-t flex space-x-3 sticky bottom-0 bg-white">
            <button
              type="button"
              onClick={handleCloseModal}
              className="flex-1 py-2.5 bg-gray-100 hover:bg-gray-200 font-bold rounded-xl text-gray-700 transition-all text-center"
            >
              Hủy bỏ
            </button>
            <button
              type="submit"
              className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-md transition-all text-center active:scale-[0.99]"
            >
              Xác nhận tạo đơn
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateOrderModal;
