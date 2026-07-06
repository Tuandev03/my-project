import { useRoutes } from "react-router-dom";
import SignIn from "../pages/SignIn/SignIn";
import SignUp from "../pages/SignUp/SignUp";
import AdminProducts from "../pages/AdminProducts/AdminProducts";

export const routesConfig = [
  {
    path: "/signin",
    element: <SignIn />,
  },
  {
    path: "/signup",
    element: <SignUp />,
  }, {
    path: "/admin/products",
    element: <AdminProducts />,
  },
];

export const AppRoutes = () => {
  const element = useRoutes(routesConfig);
  return element;
};
