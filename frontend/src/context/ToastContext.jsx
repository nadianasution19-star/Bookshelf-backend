import { createContext, useContext, useState, useRef, useCallback } from "react";

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [teks, setTeks] = useState("");
  const [tampil, setTampil] = useState(false);
  const timer = useRef(null);

  const showToast = useCallback((pesan) => {
    setTeks(pesan);
    setTampil(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setTampil(false), 2000);
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div
        role="status"
        className={`fixed bottom-6 left-1/2 z-[100] -translate-x-1/2 rounded bg-slate-900 px-5 py-3 text-sm text-[#F6F1E4] shadow-lg transition-opacity ${
          tampil ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      >
        {teks}
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);
