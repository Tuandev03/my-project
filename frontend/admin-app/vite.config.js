// vite.config.js
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react"; // Sửa lại thành gói plugin-react mặc định này

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      "/api": {
        target: "http://localhost:5000", // Đường dẫn cổng Server Node.js của bạn
        changeOrigin: true,
        secure: false,
      },
    },
  },
});
