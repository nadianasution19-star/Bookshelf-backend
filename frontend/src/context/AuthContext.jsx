import { createContext, useContext, useState, useEffect, useCallback } from "react";
import * as authService from "../services/authService";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => authService.getSesi());

  // Saat aplikasi dibuka, tanyakan ke server apakah token masih berlaku (GET /api/auth/me)
  useEffect(() => {
    if (!authService.getToken()) return;
    authService.getSesiDariServer().then(setUser);
  }, []);

  // return string error ("" kalau sukses) -> sama seperti versi lama
  const login = useCallback(async (email, password) => {
    const { error, user } = await authService.login(email, password);
    if (!error) setUser(user);
    return { error, user };
  }, []);

  const register = useCallback((nama, email, password, konfirmasi) => {
    return authService.register(nama, email, password, konfirmasi);
  }, []);

  const logout = useCallback(async () => {
    await authService.logout();
    setUser(null);
  }, []);

  const value = { user, isAdmin: user?.user_privilege === "admin", login, register, logout };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
