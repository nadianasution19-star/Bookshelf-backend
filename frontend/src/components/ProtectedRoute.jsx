import { useEffect, useRef } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// Hanya untuk UX. Pembatasan akses yang sebenarnya WAJIB dicek di backend (role dari token).
export default function AdminRoute({ children }) {
  const { user, isAdmin } = useAuth();
  const sudahAlert = useRef(false);

  useEffect(() => {
  if (user && !isAdmin && !sudahAlert.current) {
    sudahAlert.current = true;
    alert("Akses ditolak! Halaman ini khusus untuk Admin.");
  }
}, [user, isAdmin]);

  if (!user || !isAdmin) return <Navigate to="/" replace />;
  return children;
}
