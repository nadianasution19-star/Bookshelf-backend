import { createContext, useContext, useState, useCallback, useEffect } from "react";
import { useLocation } from "react-router-dom";
import BookModal from "../components/BookModal";

const BookModalContext = createContext(null);

// Modal detail buku ditaruh di sini supaya bisa dibuka dari halaman mana pun
// lewat useBookModal().openBook(id)
export function BookModalProvider({ children }) {
  const [bookId, setBookId] = useState(null);
  const openBook = useCallback((id) => setBookId(id), []);
  const closeBook = useCallback(() => setBookId(null), []);

  // tutup modal kalau pindah halaman
  const { pathname } = useLocation();
  useEffect(() => setBookId(null), [pathname]);

  return (
    <BookModalContext.Provider value={{ openBook, closeBook }}>
      {children}
      {bookId !== null && <BookModal bookId={bookId} onClose={closeBook} />}
    </BookModalContext.Provider>
  );
}

export const useBookModal = () => useContext(BookModalContext);
