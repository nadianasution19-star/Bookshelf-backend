import { useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Navbar from "./Navbar";
import Footer from "./Footer";

// Scroll ke #id saat pindah halaman (mis. /#terpopuler, /katalog#wishlist), atau ke atas kalau tanpa hash
function useScrollKeHash() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      // tunggu render selesai
      const t = setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView(), 50);
      return () => clearTimeout(t);
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);
}

export default function Layout() {
  useScrollKeHash();
  return (
    <>
      <Navbar />
      <Outlet />
      <Footer />
    </>
  );
}
