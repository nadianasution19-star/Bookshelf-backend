import { createContext, useContext, useState, useEffect, useCallback, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import * as wishlistService from "../services/wishlistService";
import { useAuth } from "./AuthContext";

const WishlistContext = createContext(null);

export function WishlistProvider({ children }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [items, setItems] = useState([]); // [{id_wishlist, user_id, book_id, added_at}]

  useEffect(() => {
    if (!user) {
      setItems([]);
      return;
    }
    wishlistService.getWishlist(user.id_user).then(setItems);
  }, [user]);

  const toggle = useCallback(
    async (bookId) => {
      if (!user) {
        alert("Silakan login dulu untuk memakai wishlist.");
        navigate("/login");
        return;
      }
      try {
        setItems(await wishlistService.toggleWishlist(user.id_user, bookId));
      } catch (err) {
        alert(err.message);
      }
    },
    [user, navigate]
  );

  const value = useMemo(
    () => ({ items, toggle, has: (bookId) => items.some((w) => w.book_id === bookId) }),
    [items, toggle]
  );

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}

export const useWishlist = () => useContext(WishlistContext);
