import React, { useEffect } from "react";
import { useFormik } from "formik";
import * as Yup from "yup";

const ProductFormModal = ({ isOpen, onClose, editingProduct, onSubmit }) => {
  // Định nghĩa mảng 5 size cố định hệ thống hỗ trợ
  const AVAILABLE_SIZES = ["S", "M", "L", "XL", "XXL"];

  const productValidationSchema = Yup.object({
    name: Yup.string().trim().required("Vui lòng nhập tên áo dài"),
    category: Yup.string().required("Vui lòng chọn danh mục"),
    pricePerDay: Yup.number()
      .typeError("Giá thuê phải là số")
      .min(1000, "Giá thuê tối thiểu là 1,000đ")
      .required("Vui lòng nhập giá thuê"),
    description: Yup.string().trim(),
    material: Yup.string().trim(),
    color: Yup.string().trim(),
    imagesInput: Yup.string()
      .trim()
      .required("Vui lòng nhập ít nhất một link ảnh"),
    // Validate mảng sizes phải có ít nhất 1 size có số lượng lớn hơn 0
    sizes: Yup.array().test(
      "at-least-one-stock",
      "Vui lòng nhập số lượng (lớn hơn 0) cho ít nhất một kích cỡ",
      (sizes) => sizes && sizes.some((s) => s.totalStock > 0),
    ),
  });

  const formik = useFormik({
    initialValues: {
      name: "",
      category: "Áo Dài Cưới",
      pricePerDay: "",
      description: "",
      material: "",
      color: "",
      // Chuẩn hóa initialValues chứa sẵn cấu trúc mảng 5 size với số lượng bằng 0
      sizes: AVAILABLE_SIZES.map((sz) => ({
        size: sz,
        totalStock: 0,
        rentedCount: 0,
      })),
      imagesInput: "",
    },
    validationSchema: productValidationSchema,
    onSubmit: async (values, { setSubmitting }) => {
      try {
        const finalValues = {
          ...values,
          images: values.imagesInput
            .split(",")
            .map((img) => img.trim())
            .filter(Boolean),
          // Lọc bỏ các size không nhập hàng (totalStock = 0) trước khi gửi lên Backend
          sizes: values.sizes
            .filter((s) => s.totalStock > 0)
            .map((s) => ({
              size: s.size,
              totalStock: Number(s.totalStock),
              rentedCount: Number(s.rentedCount || 0),
            })),
        };

        delete finalValues.imagesInput;
        await onSubmit(finalValues);
      } catch (error) {
        console.error("Lỗi modal form:", error);
      } finally {
        setSubmitting(false);
      }
    },
  });

  // Theo dõi khi bấm Sửa hoặc Đóng/Mở Modal để nạp data
  useEffect(() => {
    if (editingProduct) {
      // Map dữ liệu từ Backend trả về vào đúng cấu trúc hiển thị của Formik
      const mappedSizes = AVAILABLE_SIZES.map((sz) => {
        const found = (editingProduct.sizes || []).find((s) => s.size === sz);
        return {
          size: sz,
          totalStock: found ? found.totalStock : 0,
          rentedCount: found ? found.rentedCount : 0,
        };
      });

      formik.setValues({
        name: editingProduct.name || "",
        category: editingProduct.category || "Áo Dài Cưới",
        pricePerDay: editingProduct.pricePerDay || "",
        description: editingProduct.description || "",
        material: editingProduct.material || "",
        color: editingProduct.color || "",
        sizes: mappedSizes,
        imagesInput: editingProduct.images
          ? editingProduct.images.join(", ")
          : "",
      });
    } else {
      formik.resetForm();
    }
  }, [editingProduct, isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl max-h-[90vh] overflow-y-auto border border-gray-100">
        <div className="p-6 border-b border-gray-100 flex items-center justify-between sticky top-0 bg-white z-10">
          <h3 className="text-xl font-black text-gray-900 uppercase">
            {editingProduct
              ? "Cập nhật kho số lượng áo dài"
              : "Nhập mẫu áo dài mới"}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 text-2xl font-semibold outline-none"
          >
            &times;
          </button>
        </div>

        <form onSubmit={formik.handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Tên Áo Dài *
              </label>
              <input
                type="text"
                disabled={formik.isSubmitting}
                className={`w-full px-4 py-2 border rounded-xl outline-none focus:ring-2 focus:ring-blue-500 ${formik.touched.name && formik.errors.name ? "border-red-500" : "border-gray-300"}`}
                placeholder="Ví dụ: Áo Dài Gấm Đỏ Thêu Long Phụng"
                {...formik.getFieldProps("name")}
              />
              {formik.touched.name && formik.errors.name && (
                <span className="text-red-500 text-xs mt-1 block font-medium">
                  {formik.errors.name}
                </span>
              )}
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Danh mục *
              </label>
              <select
                disabled={formik.isSubmitting}
                className="w-full px-4 py-2 border border-gray-300 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                {...formik.getFieldProps("category")}
              >
                <option value="Áo Dài Cưới">Áo Dài Cưới</option>
                <option value="Áo Dài Cách Tân">Áo Dài Cách Tân</option>
                <option value="Áo Dài Lễ Hội">Áo Dài Lễ Hội</option>
                <option value="Áo Dài Học Sinh">Áo Dài Học Sinh</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Giá thuê / Ngày (VND) *
              </label>
              <input
                type="number"
                disabled={formik.isSubmitting}
                className={`w-full px-4 py-2 border rounded-xl outline-none focus:ring-2 focus:ring-blue-500 ${formik.touched.pricePerDay && formik.errors.pricePerDay ? "border-red-500" : "border-gray-300"}`}
                {...formik.getFieldProps("pricePerDay")}
              />
              {formik.touched.pricePerDay && formik.errors.pricePerDay && (
                <span className="text-red-500 text-xs mt-1 block font-medium">
                  {formik.errors.pricePerDay}
                </span>
              )}
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Chất liệu
              </label>
              <input
                type="text"
                disabled={formik.isSubmitting}
                className="w-full px-4 py-2 border border-gray-300 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Lụa, Gấm..."
                {...formik.getFieldProps("material")}
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Màu sắc
              </label>
              <input
                type="text"
                disabled={formik.isSubmitting}
                className="w-full px-4 py-2 border border-gray-300 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Đỏ, Vàng..."
                {...formik.getFieldProps("color")}
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Danh sách link ảnh phụ (Cách nhau bằng dấu phẩy ",") *
              </label>
              <textarea
                rows="2"
                disabled={formik.isSubmitting}
                className={`w-full px-4 py-2 border rounded-xl outline-none focus:ring-2 focus:ring-blue-500 ${formik.touched.imagesInput && formik.errors.imagesInput ? "border-red-500" : "border-gray-300"}`}
                placeholder="https://link1.png, https://link2.png"
                {...formik.getFieldProps("imagesInput")}
              />
              {formik.touched.imagesInput && formik.errors.imagesInput && (
                <span className="text-red-500 text-xs mt-1 block font-medium">
                  {formik.errors.imagesInput}
                </span>
              )}
            </div>

            {/* 🛠️ KHU VỰC NHẬP SỐ LƯỢNG CHO TỪNG SIZE KHÔNG DÙNG CHECKBOX */}
            <div className="md:col-span-2 bg-slate-50 p-4 rounded-xl border border-gray-200">
              <label className="block text-sm font-black text-slate-800 mb-3 uppercase tracking-wider">
                Số lượng tồn kho theo từng Size *
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
                {formik.values.sizes.map((item, index) => (
                  <div
                    key={item.size}
                    className="bg-white p-3 rounded-xl border border-gray-200 shadow-sm flex flex-col items-center"
                  >
                    <span className="text-sm font-bold text-gray-900 mb-1.5">
                      Size {item.size}
                    </span>
                    <input
                      type="number"
                      min="0"
                      disabled={formik.isSubmitting}
                      className="w-full px-2 py-1 text-center border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500 font-semibold"
                      value={item.totalStock === 0 ? "" : item.totalStock}
                      placeholder="0"
                      onChange={(e) => {
                        const val = parseInt(e.target.value, 10) || 0;
                        formik.setFieldValue(`sizes[${index}].totalStock`, val);
                      }}
                    />
                    {editingProduct && (
                      <span className="text-[10px] text-gray-500 mt-1">
                        Đang thuê: {item.rentedCount}
                      </span>
                    )}
                  </div>
                ))}
              </div>
              {formik.touched.sizes && formik.errors.sizes && (
                <span className="text-red-500 text-xs mt-2 block font-medium text-center">
                  {formik.errors.sizes}
                </span>
              )}
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Mô tả sản phẩm
              </label>
              <textarea
                rows="2"
                disabled={formik.isSubmitting}
                className="w-full px-4 py-2 border border-gray-300 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Thông tin chi tiết sản phẩm..."
                {...formik.getFieldProps("description")}
              />
            </div>
          </div>

          <div className="flex justify-end space-x-3 border-t border-gray-100 pt-4 mt-6">
            <button
              type="button"
              onClick={onClose}
              disabled={formik.isSubmitting}
              className="px-5 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold rounded-xl"
            >
              Hủy bỏ
            </button>
            <button
              type="submit"
              disabled={formik.isSubmitting}
              className="px-5 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold rounded-xl shadow-md"
            >
              {formik.isSubmitting
                ? "Đang xử lý..."
                : editingProduct
                  ? "Cập Nhật Kho"
                  : "Lưu Sản Phẩm"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProductFormModal;
