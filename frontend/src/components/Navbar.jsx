import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";

const linkCls = "hover:underline";

export default function Navbar() {
  const { user, isAdmin, logout } = useAuth();
  const { items: wishlist } = useWishlist();
  const navigate = useNavigate();
  const { totalItem, kosongkan } = useCart();

  const badge = (n) => (n > 99 ? "99+" : n);

  async function handleLogout() {
    await logout();
    kosongkan();
    navigate("/");
  }

  return (
    <header className="sticky top-0 z-50 bg-slate-900 text-[#F6F1E4]">
      <nav className="mx-auto flex max-w-6xl flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5 md:grid md:grid-cols-[1fr_auto_1fr]">
        <Link to="/" className="text-2xl font-bold">BOOKSHELF</Link>

        <div className="order-3 flex w-full flex-wrap justify-center gap-x-5 gap-y-1 text-sm sm:text-base md:order-none md:w-auto">
          <Link to="/" className={linkCls}>Beranda</Link>
          <Link to="/#kategori" className={linkCls}>Kategori</Link>
          <Link to="/#terpopuler" className={linkCls}>Terpopuler</Link>
          <Link to="/#newsletter" className={linkCls}>Newsletter</Link>
          <Link to="/katalog" className={linkCls}>Koleksi</Link>
          {isAdmin && (
            <Link to="/admin" className="font-bold text-amber-400 hover:underline">Admin</Link>
          )}
        </div>

        <div className="flex items-center justify-end gap-4">
          <span className="text-sm">
            {user ? (
              <>
                Halo, {user.nama_lengkap.split(" ")[0]} |{" "}
                <button onClick={handleLogout} className="hover:underline">Logout</button>
              </>
            ) : (
              <Link to="/login" className="hover:underline">Login</Link>
            )}
          </span>

          <Link to="/katalog#wishlist" aria-label="Wishlist" title="Wishlist" className="relative hover:text-amber-400">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 21s-7-4.6-9.3-9A5.4 5.4 0 0 1 12 6a5.4 5.4 0 0 1 9.3 6c-2.3 4.4-9.3 9-9.3 9z" />
            </svg>
            <span className="absolute -top-2 -right-2 flex h-5 w-5 items-center justify-center rounded-full bg-amber-600 text-xs text-white">
              {badge(wishlist.length)}
            </span>
          </Link>

          <Link to="/keranjang" aria-label="Keranjang" title="Keranjang" className="relative hover:text-amber-400">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M3 4h2l2.5 11h10L20 7H6" />
              <circle cx="9" cy="20" r="1.5" />
              <circle cx="17" cy="20" r="1.5" />
            </svg>
            <span className="absolute -top-2 -right-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-amber-600 px-1 text-xs text-white">
              {badge(totalItem)}
            </span>
          </Link>
        </div>
      </nav>
    </header>
  );
}
