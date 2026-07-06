// src/pages/Admin/ProductFormModal.jsx
import React, { useEffect } from "react";
import { useFormik } from "formik";
import * as Yup from "yup";

const ProductFormModal = ({ isOpen, onClose, editingProduct, onSubmit }) => {
  // 1. Định nghĩa Schema Validation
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
    status: Yup.string().required("Vui lòng chọn trạng thái ban đầu"),
    sizes: Yup.array().min(1, "Vui lòng chọn ít nhất một kích cỡ (Size)"),
    imagesInput: Yup.string().trim().required("Vui lòng nhập ít nhất một link ảnh"),
  });

  // 2. Cấu hình Formik ban đầu
  const formik = useFormik({
    initialValues: {
      name: "",
      category: "Áo Dài Cưới",
      pricePerDay: "",
      description: "",
      material: "",
      color: "",
      status: "Chưa thuê",
      sizes: [],
      imagesInput: "",
    },
    validationSchema: productValidationSchema,
    onSubmit: async (values, { setSubmitting }) => {
      await onSubmit(values);
      setSubmitting(false);
    },
  });

  // 3. Lắng nghe thay đổi khi sửa sản phẩm để đổ dữ liệu vào Form
  useEffect(() => {
    if (editingProduct) {
      formik.setValues({
        name: editingProduct.name,
        category: editingProduct.category,
        pricePerDay: editingProduct.pricePerDay,
        description: editingProduct.description || "",
        material: editingProduct.material || "",
        color: editingProduct.color || "",
        status: editingProduct.status,
        sizes: editingProduct.sizes || [],
        imagesInput: editingProduct.images ? editingProduct.images.join(", ") : "",
      });
    } else {
      formik.resetForm();
    }
  }, [editingProduct, isOpen]);

  // Xử lý Checkbox của Size linh hoạt
  const handleSizeChange = (e) => {
    const { value, checked } = e.target;
    let currentSizes = [...formik.values.sizes];
    if (checked) {
      currentSizes.push(value);
    } else {
      currentSizes = currentSizes.filter((s) => s !== value);
    }
    formik.setFieldValue("sizes", currentSizes);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl max-h-[90vh] overflow-y-auto border border-gray-100">
        <div className="p-6 border-b border-gray-100 flex items-center justify-between sticky top-0 bg-white z-10">
          <h3 className="text-xl font-black text-gray-900 uppercase">
            {editingProduct ? "Cập nhật thông tin áo dài" : "Thêm áo dài mới vào kho"}
          </h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-2xl font-semibold outline-none">&times;</button>
        </div>

        <form onSubmit={formik.handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-sm font-semibold text-gray-700 mb-1">Tên Áo Dài *</label>
              <input
                type="text"
                disabled={formik.isSubmitting}
                className={`w-full px-4 py-2 border rounded-xl outline-none focus:ring-2 focus:ring-blue-500 ${formik.touched.name && formik.errors.name ? "border-red-500" : "border-gray-300"}`}
                placeholder="Ví dụ: Áo Dài Gấm Đỏ Thêu Long Phụng"
                {...formik.getFieldProps("name")}
              />
              {formik.touched.name && formik.errors.name && <span className="text-red-500 text-xs mt-1 block font-medium">{formik.errors.name}</span>}
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Danh mục *</label>
              <select disabled={formik.isSubmitting} className="w-full px-4 py-2 border border-gray-300 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 bg-white" {...formik.getFieldProps("category")}>
                <option value="Áo Dài Cưới">Áo Dài Cưới</option>
                <option value="Áo Dài Cách Tân">Áo Dài Cách Tân</option>
                <option value="Áo Dài Lễ Hội">Áo Dài Lễ Hội</option>
                <option value="Áo Dài Học Sinh">Áo Dài Học Sinh</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Giá thuê / Ngày (VND) *</label>
              <input
                type="number"
                disabled={formik.isSubmitting}
                className={`w-full px-4 py-2 border rounded-xl outline-none focus:ring-2 focus:ring-blue-500 ${formik.touched.pricePerDay && formik.errors.pricePerDay ? "border-red-500" : "border-gray-300"}`}
                placeholder="Ví dụ: 250000"
                {...formik.getFieldProps("pricePerDay")}
              />
              {formik.touched.pricePerDay && formik.errors.pricePerDay && <span className="text-red-500 text-xs mt-1 block font-medium">{formik.errors.pricePerDay}</span>}
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Chất liệu</label>
              <input type="text" disabled={formik.isSubmitting} className="w-full px-4 py-2 border border-gray-300 rounded-xl outline-none focus:ring-2 focus:ring-blue-500" placeholder="Lụa, Gấm, Nhung..." {...formik.getFieldProps("material")} />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Màu sắc</label>
              <input type="text" disabled={formik.isSubmitting} className="w-full px-4 py-2 border border-gray-300 rounded-xl outline-none focus:ring-2 focus:ring-blue-500" placeholder="Đỏ thắm, Vàng hoàng kim..." {...formik.getFieldProps("color")} />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-semibold text-gray-700 mb-1">Danh sách link ảnh phụ (Cách nhau bằng dấu phẩy ",") *</label>
              <textarea
                rows="2"
                disabled={formik.isSubmitting}
                className={`w-full px-4 py-2 border rounded-xl outline-none focus:ring-2 focus:ring-blue-500 ${formik.touched.imagesInput && formik.errors.imagesInput ? "border-red-500" : "border-gray-300"}`}
                placeholder="https://anh1.png, https://anh2.png"
                {...formik.getFieldProps("imagesInput")}
              />
              {formik.touched.imagesInput && formik.errors.imagesInput && <span className="text-red-500 text-xs mt-1 block font-medium">{formik.errors.imagesInput}</span>}
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-semibold text-gray-700 mb-1">Kích cỡ sẵn có (Sizes) *</label>
              <div className="flex gap-4 mt-2">
                {["S", "M", "L", "XL", "XXL"].map((size) => (
                  <label key={size} className="inline-flex items-center space-x-2 font-bold text-gray-700 cursor-pointer">
                    <input type="checkbox" value={size} disabled={formik.isSubmitting} checked={formik.values.sizes.includes(size)} onChange={handleSizeChange} className="w-5 h-5 text-indigo-600 rounded border-gray-300 focus:ring-indigo-500" />
                    <span>{size}</span>
                  </label>
                ))}
              </div>
              {formik.touched.sizes && formik.errors.sizes && <span className="text-red-500 text-xs mt-1 block font-medium">{formik.errors.sizes}</span>}
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-semibold text-gray-700 mb-1">Trạng thái kho hàng *</label>
              <select disabled={formik.isSubmitting} className="w-full px-4 py-2 border border-gray-300 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 bg-white" {...formik.getFieldProps("status")}>
                <option value="Chưa thuê">Chưa thuê (Sẵn sàng)</option>
                <option value="Đã thuê">Đã thuê</option>
                <option value="Đang giặt ủi">Đang giặt ủi</option>
                <option value="Bảo dưỡng">Bảo dưỡng (Hỏng hóc)</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-semibold text-gray-700 mb-1">Mô tả sản phẩm</label>
              <textarea rows="3" disabled={formik.isSubmitting} className="w-full px-4 py-2 border border-gray-300 rounded-xl outline-none focus:ring-2 focus:ring-blue-500" placeholder="Thông tin chi tiết về thêu hoa văn, form dáng..." {...formik.getFieldProps("description")} />
            </div>
          </div>

          <div className="flex justify-end space-x-3 border-t border-gray-100 pt-4 mt-6">
            <button type="button" onClick={onClose} disabled={formik.isSubmitting} className="px-5 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold rounded-xl transition-all">Hủy bỏ</button>
            <button type="submit" disabled={formik.isSubmitting} className="px-5 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold rounded-xl shadow-md transition-all">
              {formik.isSubmitting ? "Đang xử lý..." : editingProduct ? "Cập Nhật" : "Lưu Sản Phẩm"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProductFormModal;