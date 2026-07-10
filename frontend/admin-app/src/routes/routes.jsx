import { useRoutes } from "react-router-dom";
import SignIn from "../pages/SignIn/SignIn";
import SignUp from "../pages/SignUp/SignUp";
import AdminProducts from "../pages/AdminProducts/AdminProducts";
import AdminOrders from "../pages/AdminProducts/AdminOrders";
import AdminCustomer from "../pages/AdminProducts/AdminCustomer";
import AdminDashboard from "../pages/AdminProducts/AdminDashboard";

export const routesConfig = [
  {
    path: "/signin",
    element: <SignIn />,
  },
  {
    path: "/signup",
    element: <SignUp />,
  },
  {
    path: "/admin/products",
    element: <AdminProducts />,
  },
   {
    path: "/admin/orders",
    element: <AdminOrders />,
  },
   {
    path: "/admin/customers",
    element: <AdminCustomer />,
  },
   {
    path: "/admin/dashboard",
    element: <AdminDashboard />,
  },
  
];

export const AppRoutes = () => {
  const element = useRoutes(routesConfig);
  return element;
};
