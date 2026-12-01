import { Routes, Route } from "react-router-dom";
import Layout from "./components/Layout";
import AdminRoute from "./components/ProtectedRoute";
import Home from "./pages/Home";
import Katalog from "./pages/Katalog";
import Keranjang from "./pages/Keranjang";
import Login from "./pages/Login";
import Admin from "./pages/Admin";

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/katalog" element={<Katalog />} />
        <Route path="/keranjang" element={<Keranjang />} />
        <Route path="/login" element={<Login />} />
        <Route path="/admin" element={<AdminRoute><Admin /></AdminRoute>} />
        <Route path="*" element={<p className="p-16 text-center">Halaman tidak ditemukan.</p>} />
      </Route>
    </Routes>
  );
}
