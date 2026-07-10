// src/pages/Register.jsx
import React, { useEffect } from "react";
import { useDispatch } from "react-redux";
import { registerUser, clearError } from "../../features/authSlice";
import { useNavigate, Link } from "react-router-dom";
import { toast } from "react-toastify";
import { useFormik } from "formik";
import * as Yup from "yup";

const SignUp = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  // Chỉ giữ lại useEffect này để dọn dẹp bộ nhớ lỗi cũ khi vừa đổi trang
  useEffect(() => {
    dispatch(clearError());
  }, [dispatch]);

  const validationSchema = Yup.object({
    name: Yup.string().trim().required("Vui lòng nhập họ và tên của bạn"),
    email: Yup.string()
      .email("Định dạng email không hợp lệ")
      .required("Vui lòng nhập địa chỉ email"),
    password: Yup.string()
      .min(6, "Mật khẩu phải chứa nhất 6 ký tự")
      .required("Vui lòng nhập mật khẩu"),
    confirmPassword: Yup.string()
      .oneOf([Yup.ref("password"), null], "Mật khẩu xác nhận không trùng khớp")
      .required("Vui lòng xác nhận lại mật khẩu"),
  });

  const formik = useFormik({
    initialValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
    validationSchema: validationSchema,
    onSubmit: async (values, { setSubmitting }) => {
      try {
        // Thực hiện gửi dữ liệu và bóc tách kết quả trực tiếp bằng unwrap()
        await dispatch(
          registerUser({
            name: values.name,
            email: values.email,
            password: values.password,
          }),
        ).unwrap();

        // CHỈ CHẠY VÀO ĐÂY KHI BACKEND TRẢ VỀ SUCCESS (200/201)
        toast.success("Đăng ký tài khoản hệ thống thành công!");
        navigate("/signin");
      } catch (backendError) {
        // CHẠY VÀO ĐÂY KHI BACKEND TRẢ VỀ LỖI (400/500...)
        toast.error(backendError || "Đăng ký thất bại. Vui lòng thử lại!", {
          position: "top-right",
          autoClose: 3000,
        });
      } finally {
        setSubmitting(false); // Mở khóa trạng thái submit của Formik
      }
    },
  });

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 px-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 space-y-6 border border-gray-100 transition-all">
        <div className="text-center">
          <h2 className="text-3xl font-black text-gray-900 tracking-tight">
            ĐĂNG KÝ
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Tạo tài khoản quản lý hệ thống
          </p>
        </div>

        <form className="space-y-4" onSubmit={formik.handleSubmit}>
          {/* Trường Họ và Tên */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">
              Họ và tên
            </label>
            <input
              type="text"
              disabled={formik.isSubmitting}
              className={`w-full px-4 py-2.5 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all disabled:bg-gray-50 ${
                formik.touched.name && formik.errors.name
                  ? "border-red-500 focus:ring-red-300"
                  : "border-gray-300"
              }`}
              placeholder="Nguyễn Văn A"
              {...formik.getFieldProps("name")}
            />
            {formik.touched.name && formik.errors.name && (
              <span className="text-red-500 text-xs mt-1 block font-medium">
                {formik.errors.name}
              </span>
            )}
          </div>

          {/* Trường Email */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">
              Email
            </label>
            <input
              type="email"
              disabled={formik.isSubmitting}
              className={`w-full px-4 py-2.5 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all disabled:bg-gray-50 ${
                formik.touched.email && formik.errors.email
                  ? "border-red-500 focus:ring-red-300"
                  : "border-gray-300"
              }`}
              placeholder="example@gmail.com"
              {...formik.getFieldProps("email")}
            />
            {formik.touched.email && formik.errors.email && (
              <span className="text-red-500 text-xs mt-1 block font-medium">
                {formik.errors.email}
              </span>
            )}
          </div>

          {/* Trường Mật khẩu */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">
              Mật khẩu
            </label>
            <input
              type="password"
              disabled={formik.isSubmitting}
              className={`w-full px-4 py-2.5 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all disabled:bg-gray-50 ${
                formik.touched.password && formik.errors.password
                  ? "border-red-500 focus:ring-red-300"
                  : "border-gray-300"
              }`}
              placeholder="Tối thiểu 6 ký tự"
              {...formik.getFieldProps("password")}
            />
            {formik.touched.password && formik.errors.password && (
              <span className="text-red-500 text-xs mt-1 block font-medium">
                {formik.errors.password}
              </span>
            )}
          </div>

          {/* Trường Xác nhận lại mật khẩu */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">
              Xác nhận lại mật khẩu
            </label>
            <input
              type="password"
              disabled={formik.isSubmitting}
              className={`w-full px-4 py-2.5 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all disabled:bg-gray-50 ${
                formik.touched.confirmPassword && formik.errors.confirmPassword
                  ? "border-red-500 focus:ring-red-300"
                  : "border-gray-300"
              }`}
              placeholder="••••••••"
              {...formik.getFieldProps("confirmPassword")}
            />
            {formik.touched.confirmPassword &&
              formik.errors.confirmPassword && (
                <span className="text-red-500 text-xs mt-1 block font-medium">
                  {formik.errors.confirmPassword}
                </span>
              )}
          </div>

          <button
            type="submit"
            disabled={formik.isSubmitting}
            className="w-full mt-2 py-3 px-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold rounded-xl shadow-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all disabled:from-gray-400 disabled:to-gray-400 disabled:cursor-not-allowed"
          >
            {formik.isSubmitting
              ? "Đang khởi tạo tài khoản..."
              : "Đăng Ký Ngay"}
          </button>
        </form>

        <div className="text-center text-sm text-gray-600 border-t border-gray-100 pt-4">
          Bạn đã có tài khoản rồi?{" "}
          <Link
            to="/signin"
            className="text-blue-600 hover:text-blue-800 font-semibold underline transition-all"
          >
            Đăng nhập tại đây
          </Link>
        </div>
      </div>
    </div>
  );
};

export default SignUp;
