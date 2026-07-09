// backend/controllers/orderController.js
const Order = require("../models/orderModel");
const Product = require("../models/Products");
const Customer = require("../models/customerModel"); // 👈 THÊM: Import model khách hàng

// 1. Hàm lấy toàn bộ đơn hàng
exports.getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find().populate("products.product");
    res.status(200).json(orders);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Lỗi lấy danh sách đơn", error: error.message });
  }
};

// 2. Hàm tạo đơn hàng mới tại quầy
exports.createOrder = async (req, res) => {
  try {
    const {
      customerName,
      customerPhone,
      shippingAddress,
      startDate,
      endDate,
      products,
      discount,
      deposit,
    } = req.body;

    if (products && products.length > 0) {
      for (const item of products) {
        const dbProduct = await Product.findById(item.product);
        if (!dbProduct) {
          return res.status(404).json({
            message: `Không tìm thấy sản phẩm với ID: ${item.product}`,
          });
        }

        const sizeInfo = dbProduct.sizes.find((s) => s.size === item.size);
        if (!sizeInfo) {
          return res.status(400).json({
            message: `Sản phẩm "${dbProduct.name}" không hỗ trợ size ${item.size}`,
          });
        }

        const availableStock = sizeInfo.totalStock - sizeInfo.rentedCount;
        const requestedQty = item.quantity || 1;

        if (availableStock < requestedQty) {
          return res.status(400).json({
            message: `Sản phẩm "${dbProduct.name}" (Size ${item.size}) hiện chỉ còn ${availableStock} cái trong kho, không đủ cấp cho số lượng yêu cầu (${requestedQty} cái).`,
          });
        }
      }
    }

    let originalTotal = 0;
    if (products && products.length > 0) {
      originalTotal = products.reduce((sum, item) => {
        const itemQty = item.quantity || 1;
        const itemPrice = item.price || 0;
        return sum + itemPrice * itemQty;
      }, 0);
    }

    const activeDiscount = discount ? Number(discount) : 0;
    const activeDeposit = deposit ? Number(deposit) : 0;
    const finalTotalAmount = Math.max(0, originalTotal - activeDiscount);

    // 🌟 LOGIC TỰ ĐỘNG XỬ LÝ KHÁCH HÀNG KHI TẠO ĐƠN
    if (customerPhone) {
      // Tìm xem số điện thoại này đã có trong danh sách khách hàng chưa
      // upsert: true nghĩa là chưa có thì tự tạo mới, có rồi thì cập nhật tên/địa chỉ mới nhất
      await Customer.findOneAndUpdate(
        { phone: customerPhone.trim() },
        {
          name: customerName,
          address: shippingAddress || "Nhận tại cửa hàng",
        },
        { upsert: true, new: true, setDefaultsOnInsert: true },
      );
    }

    const newOrder = new Order({
      customerName,
      customerPhone: customerPhone.trim(),
      shippingAddress,
      startDate,
      endDate,
      products,
      discount: activeDiscount,
      deposit: activeDeposit,
      totalAmount: finalTotalAmount,
      status: "Chờ duyệt",
    });

    const savedOrder = await newOrder.save();
    const populatedOrder = await Order.findById(savedOrder._id).populate(
      "products.product",
    );

    res.status(201).json(populatedOrder);
  } catch (error) {
    res.status(500).json({
      message: "Lỗi hệ thống khi tạo đơn hàng mới",
      error: error.message,
    });
  }
};

// 3. Hàm cập nhật thông tin đơn hàng và tự động cộng/trừ số lượng thuê trong kho
exports.updateOrderStatus = async (req, res) => {
  try {
    const { orderId } = req.params;
    const currentOrder =
      await Order.findById(orderId).populate("products.product");
    if (!currentOrder)
      return res.status(404).json({ message: "Không tìm thấy đơn" });

    const {
      customerName,
      customerPhone,
      shippingAddress,
      startDate,
      endDate,
      discount,
      deposit,
      status,
      penaltyFee,
      penaltyReason,
      returnedDeposit,
    } = req.body;

    const oldStatus = currentOrder.status;
    const newStatus = status || currentOrder.status;

    let originalTotalAmount = 0;
    if (currentOrder.products && currentOrder.products.length > 0) {
      originalTotalAmount = currentOrder.products.reduce((sum, item) => {
        return sum + (item.price || 0) * (item.quantity || 1);
      }, 0);
    } else {
      originalTotalAmount =
        currentOrder.totalAmount +
        (currentOrder.discount || 0) -
        (currentOrder.penaltyFee || 0);
    }

    const activeDiscount =
      discount !== undefined ? Number(discount) : currentOrder.discount || 0;
    const activeDeposit =
      deposit !== undefined ? Number(deposit) : currentOrder.deposit || 0;

    const activePenaltyFee =
      penaltyFee !== undefined
        ? Number(penaltyFee)
        : currentOrder.penaltyFee || 0;
    const activePenaltyReason =
      penaltyReason !== undefined
        ? penaltyReason
        : currentOrder.penaltyReason || "";

    let activeReturnedDeposit = currentOrder.returnedDeposit || 0;
    if (newStatus === "Hoàn thành") {
      activeReturnedDeposit =
        returnedDeposit !== undefined
          ? Number(returnedDeposit)
          : Math.max(0, activeDeposit - activePenaltyFee);
    }

    const calculatedTotalAmount =
      Math.max(0, originalTotalAmount - activeDiscount) + activePenaltyFee;

    const updatePayload = {
      customerName: customerName || currentOrder.customerName,
      customerPhone: (customerPhone || currentOrder.customerPhone)?.trim(),
      shippingAddress: shippingAddress || currentOrder.shippingAddress,
      startDate: startDate || currentOrder.startDate,
      endDate: endDate || currentOrder.endDate,
      discount: activeDiscount,
      deposit: activeDeposit,
      penaltyFee: activePenaltyFee,
      penaltyReason: activePenaltyReason,
      returnedDeposit: activeReturnedDeposit,
      totalAmount: calculatedTotalAmount,
      status: newStatus,
    };

    if (
      ["Đã trả đồ", "Hoàn thành"].includes(newStatus) &&
      !currentOrder.actualReturnDate
    ) {
      updatePayload.actualReturnDate = new Date();
    }

    // Tiến hành cập nhật vào Database đơn hàng
    const updatedOrder = await Order.findByIdAndUpdate(
      orderId,
      { $set: updatePayload },
      { new: true, runValidators: true },
    ).populate("products.product");

    // 🌟 LOGIC TỰ ĐỘNG CẬP NHẬT THỐNG KÊ KHÁCH HÀNG KHI ĐƠN CHUYỂN SANG HOÀN THÀNH
    if (newStatus === "Hoàn thành" && oldStatus !== "Hoàn thành") {
      const targetPhone = updatedOrder.customerPhone;
      if (targetPhone) {
        // Tăng số đơn (+1), cộng dồn tổng tiền tiêu dùng (+totalAmount)
        // Nếu có phí phạt thì tăng số lần vi phạm penaltyCount (+1) ngược lại giữ nguyên (+0)
        const penaltyIncrement = activePenaltyFee > 0 ? 1 : 0;

        await Customer.updateOne(
          { phone: targetPhone },
          {
            $inc: {
              totalOrders: 1,
              totalSpent: calculatedTotalAmount,
              penaltyCount: penaltyIncrement,
            },
          },
        );
      }
    }

    // 🛠️ LOGIC TỰ ĐỘNG CẬP NHẬT RENTED_COUNT THEO TRẠNG THÁI ĐƠN HÀNG
    const isNowActive = ["Đang thuê", "Đã duyệt"].includes(newStatus);
    const wasOldActive = ["Đang thuê", "Đã duyệt"].includes(oldStatus);

    if (isNowActive && !wasOldActive) {
      await Promise.all(
        updatedOrder.products.map(async (item) => {
          if (item.product && item.size) {
            await Product.updateOne(
              {
                _id: item.product._id || item.product,
                "sizes.size": item.size,
              },
              { $inc: { "sizes.$.rentedCount": item.quantity || 1 } },
            );
          }
        }),
      );
    } else if (!isNowActive && wasOldActive) {
      await Promise.all(
        updatedOrder.products.map(async (item) => {
          if (item.product && item.size) {
            await Product.updateOne(
              {
                _id: item.product._id || item.product,
                "sizes.size": item.size,
              },
              { $inc: { "sizes.$.rentedCount": -(item.quantity || 1) } },
            );
          }
        }),
      );
    }

    res.status(200).json(updatedOrder);
  } catch (error) {
    res.status(500).json({ message: "Lỗi cập nhật đơn", error: error.message });
  }
};

// 4. Hàm xóa đơn hàng
exports.deleteOrder = async (req, res) => {
  try {
    const { orderId } = req.params;

    const currentOrder = await Order.findById(orderId);
    if (
      currentOrder &&
      ["Đang thuê", "Đã duyệt"].includes(currentOrder.status)
    ) {
      await Promise.all(
        currentOrder.products.map(async (item) => {
          if (item.product && item.size) {
            await Product.updateOne(
              { _id: item.product, "sizes.size": item.size },
              { $inc: { "sizes.$.rentedCount": -(item.quantity || 1) } },
            );
          }
        }),
      );
    }

    await Order.findByIdAndDelete(orderId);
    res.status(200).json({ message: "Xóa đơn hàng thành công", orderId });
  } catch (error) {
    res.status(500).json({ message: "Lỗi xóa đơn", error: error.message });
  }
};

exports.getDashboardStats = async (req, res) => {
  try {
    const { range } = req.query; // Nhận tham số lọc từ client gửi lên

    const todayStart = new Date(); todayStart.setHours(0, 0, 0, 0);
    const todayEnd = new Date(); todayEnd.setHours(23, 59, 59, 999);

    // Xử lý động mốc thời gian dựa theo filter
    const timeAgo = new Date();
    let dateFormat = "%Y-%m-%d"; // Mặc định hiển thị dạng ngày: 2026-07-09

    if (range === "30day") {
      timeAgo.setDate(timeAgo.getDate() - 30);
    } else if (range === "1year") {
      timeAgo.setFullYear(timeAgo.getFullYear() - 1);
      dateFormat = "%Y-%m"; // Nếu xem theo năm, gom nhóm doanh thu theo từng Tháng (VD: 2026-07)
    } else {
      timeAgo.setDate(timeAgo.getDate() - 7); // Mặc định là 7 ngày
    }

    const stats = await Order.aggregate([
      {
        $facet: {
          summary: [
            {
              $group: {
                _id: null,
                totalRevenue: {
                  $sum: { $cond: [{ $regexMatch: { input: "$status", regex: "Hoàn thành", options: "i" } }, "$totalAmount", 0] }
                },
                pendingCount: {
                  $sum: { $cond: [{ $regexMatch: { input: "$status", regex: "Chờ duyệt", options: "i" } }, 1, 0] }
                }
              }
            }
          ],
          chartData: [
            {
              $match: {
                createdAt: { $gte: timeAgo },
                status: { $regex: "Hoàn thành", $options: "i" }
              },
            },
            {
              $group: {
                _id: { $dateToString: { format: dateFormat, date: "$createdAt" } },
                doanhThu: { $sum: "$totalAmount" },
              },
            },
            { $sort: { _id: 1 } },
          ],
        },
      },
    ]);

    // Lấy danh sách đơn Đang thuê (Giữ nguyên logic bất tử đã chạy)
    const allRentingOrders = await Order.find({ status: { $regex: /Đang thuê/i } });
    let rentingCount = allRentingOrders.length;
    let returnTodayCount = 0;
    let overdueCount = 0;
    let criticalOrdersRaw = [];

    allRentingOrders.forEach(order => {
      let orderEndDate = null;
      if (order.endDate) {
        const dateStr = String(order.endDate).trim();
        if (dateStr.includes('/')) {
          const parts = dateStr.split('/');
          if (parts.length === 3) {
            const p0 = parseInt(parts[0], 10);
            const p1 = parseInt(parts[1], 10);
            const p2 = parseInt(parts[2], 10);
            if (p0 > 12) {
              orderEndDate = new Date(p2, p1 - 1, p0);
            } else {
              orderEndDate = new Date(p2, p0 - 1, p1);
              if (isNaN(orderEndDate.getTime())) orderEndDate = new Date(p2, p1 - 1, p0);
            }
          }
        }
        if (!orderEndDate || isNaN(orderEndDate.getTime())) {
          orderEndDate = new Date(order.endDate);
        }
      }

      if (!orderEndDate || isNaN(orderEndDate.getTime())) {
        orderEndDate = new Date(2012, 11, 4);
      }

      if (orderEndDate >= todayStart && orderEndDate <= todayEnd) {
        returnTodayCount++;
      } else if (orderEndDate < todayStart) {
        overdueCount++;
      }

      criticalOrdersRaw.push({
        _id: order._id,
        customerName: order.customerName || "Khách hàng",
        customerPhone: order.customerPhone || "---",
        endDate: orderEndDate,
        displayEndDate: order.endDate,
        totalAmount: order.totalAmount || 0
      });
    });

    const criticalOrders = criticalOrdersRaw
      .sort((a, b) => a.endDate - b.endDate)
      .slice(0, 5)
      .map(item => ({
        _id: item._id,
        customerName: item.customerName,
        customerPhone: item.customerPhone,
        endDate: item.displayEndDate, 
        totalAmount: item.totalAmount
      }));

    const summaryData = stats[0].summary[0] || { totalRevenue: 0, pendingCount: 0 };
    const formattedChartData = stats[0].chartData.map((item) => ({
      name: item._id,
      doanhThu: item.doanhThu,
    }));

    res.status(200).json({
      success: true,
      data: {
        totalRevenue: summaryData.totalRevenue,
        rentingCount,
        pendingCount: summaryData.pendingCount,
        returnTodayCount,
        overdueCount,
        chartData: formattedChartData,
        criticalOrders
      }
    });

  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};