import { createBrowserRouter } from "react-router";
import { Layout } from "./components/Layout";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { Login } from "./pages/Login";
import { Dashboard } from "./pages/Dashboard";
import { Appointments } from "./pages/Appointments";
import { Rentals } from "./pages/Rentals";
import { WeddingPackages } from "./pages/WeddingPackages";
import { Products } from "./pages/Products";
import { Clients } from "./pages/Clients";
import { TodoLists } from "./pages/TodoLists";

export const router = createBrowserRouter([
  {
    path: "/login",
    Component: Login,
  },
  {
    path: "/",
    element: (
      <ProtectedRoute>
        <Layout />
      </ProtectedRoute>
    ),
    children: [
      { index: true, Component: Dashboard },
      { path: "appointments", Component: Appointments },
      { path: "rentals", Component: Rentals },
      { path: "wedding-packages", Component: WeddingPackages },
      { path: "products", Component: Products },
      { path: "clients", Component: Clients },
      { path: "todo", Component: TodoLists },
    ],
  },
]);