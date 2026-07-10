// src/pages/SignIn/SignIn.jsx
import React, { useEffect } from "react";
import { useDispatch } from "react-redux";
import { loginUser, clearError } from "../../features/authSlice";
import { useNavigate, Link } from "react-router-dom";
import { toast } from "react-toastify";
import { useFormik } from "formik";
import * as Yup from "yup";

const SignIn = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  useEffect(() => {
    dispatch(clearError());
  }, [dispatch]);

  const validationSchema = Yup.object({
    email: Yup.string()
      .email("Định dạng email không hợp lệ")
      .required("Vui lòng nhập địa chỉ email"),
    password: Yup.string().required("Vui lòng nhập mật khẩu"),
  });

  const formik = useFormik({
    initialValues: {
      email: "",
      password: "",
    },
    validationSchema: validationSchema,
    onSubmit: async (values, { setSubmitting }) => {
      try {
        const loggedInUser = await dispatch(
          loginUser({
            email: values.email,
            password: values.password,
          }),
        ).unwrap();

        // CHỈ CHẠY VÀO ĐÂY KHI ĐĂNG NHẬP THÀNH CÔNG
        toast.success(`Chào mừng ${loggedInUser.user.name} quay trở lại!`, {
          position: "top-right",
          autoClose: 2500,
        });
        navigate("/");
      } catch (backendError) {
        // CHẠY VÀO ĐÂY KHI SAI TÀI KHOẢN / MẬT KHẨU
        toast.error(backendError || "Đăng nhập thất bại!");
      } finally {
        setSubmitting(false);
      }
    },
  });

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 px-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 space-y-6 border border-gray-100 transition-all">
        <div className="text-center">
          <h2 className="text-3xl font-black text-gray-900 tracking-tight">
            ĐĂNG NHẬP
          </h2>
          <p className="mt-2 text-sm text-gray-500">
            Hệ thống quản lý cửa hàng Áo Dài
          </p>
        </div>

        <form className="space-y-5" onSubmit={formik.handleSubmit}>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">
              Email tài khoản
            </label>
            <input
              type="email"
              disabled={formik.isSubmitting}
              className={`w-full px-4 py-2.5 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all disabled:bg-gray-50 ${
                formik.touched.email && formik.errors.email
                  ? "border-red-500 focus:ring-red-300"
                  : "border-gray-300"
              }`}
              placeholder="admin@example.com"
              {...formik.getFieldProps("email")}
            />
            {formik.touched.email && formik.errors.email && (
              <span className="text-red-500 text-xs mt-1 block font-medium">
                {formik.errors.email}
              </span>
            )}
          </div>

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
              placeholder="••••••••"
              {...formik.getFieldProps("password")}
            />
            {formik.touched.password && formik.errors.password && (
              <span className="text-red-500 text-xs mt-1 block font-medium">
                {formik.errors.password}
              </span>
            )}
          </div>

          <button
            type="submit"
            disabled={formik.isSubmitting}
            className="w-full py-3 px-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold rounded-xl shadow-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all disabled:from-gray-400"
          >
            {formik.isSubmitting ? "Đang xác thực..." : "Đăng Nhập"}
          </button>
        </form>

        <div className="text-center text-sm text-gray-600 border-t border-gray-100 pt-4">
          Chưa có tài khoản hệ thống?{" "}
          <Link
            to="/register"
            className="text-blue-600 hover:text-blue-800 font-semibold underline"
          >
            Đăng ký ngay
          </Link>
        </div>
      </div>
    </div>
  );
};

export default SignIn;
