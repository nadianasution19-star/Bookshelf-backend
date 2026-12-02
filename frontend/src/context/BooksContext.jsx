import { createContext, useContext, useState, useEffect, useCallback, useMemo } from "react";
import * as bookService from "../services/bookService";

const BooksContext = createContext(null);

export function BooksProvider({ children }) {
  const [books, setBooks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
  try {
    const [b, c] = await Promise.all([bookService.getBooks(), bookService.getCategories()]);
    setBooks(b);
    setCategories(c);
  } catch (err) {
    console.error(err);
  } finally {
    setLoading(false);
  }
}, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const value = useMemo(
    () => ({
      books,
      categories,
      loading,
      refresh,
      getBookById: (id) => books.find((b) => b.id === Number(id)) ?? null,
      namaKategori: (id) => categories.find((k) => k.id === Number(id))?.nama_kategori ?? "",
    }),
    [books, categories, loading, refresh]
  );

  return <BooksContext.Provider value={value}>{children}</BooksContext.Provider>;
}

export const useBooks = () => useContext(BooksContext);
