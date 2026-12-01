import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const inputCls = "border-2 border-slate-900 px-4 py-3";
const btnCls = "border-2 border-slate-900 bg-slate-900 px-6 py-3 font-bold text-[#F6F1E4] transition hover:bg-black";

export default function Login() {
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const [tab, setTab] = useState("masuk");
  const [pesan, setPesan] = useState({ teks: "", error: false });
  const [masuk, setMasuk] = useState({ email: "", password: "" });
  const [daftar, setDaftar] = useState({ nama: "", email: "", password: "", konfirmasi: "" });

  function pilihTab(nama) {
    setTab(nama);
    setPesan({ teks: "", error: false });
  }

  async function submitMasuk(e) {
    e.preventDefault();
    const { error, user } = await login(masuk.email, masuk.password);
    if (error) return setPesan({ teks: error, error: true });

    setPesan({ teks: "Berhasil masuk. Mengalihkan...", error: false });
    setTimeout(() => navigate(user.user_privilege === "admin" ? "/admin" : "/katalog"), 800);
  }

  async function submitDaftar(e) {
    e.preventDefault();
    const error = await register(daftar.nama, daftar.email, daftar.password, daftar.konfirmasi);
    if (error) return setPesan({ teks: error, error: true });

    setMasuk({ email: daftar.email, password: "" });
    setDaftar({ nama: "", email: "", password: "", konfirmasi: "" });
    setTab("masuk");
    setPesan({ teks: "Akun berhasil dibuat. Silakan masuk dengan password Anda.", error: false });
  }

  const tabCls = (n) => `flex-1 py-2 font-bold ${tab === n ? "bg-slate-900 text-[#F6F1E4]" : ""}`;

  return (
    <main className="mx-auto max-w-md px-5 py-12">
      <div className="border-2 border-slate-900 bg-white p-6">
        <div className="mb-6 flex border-b-2 border-slate-900">
          <button onClick={() => pilihTab("masuk")} className={tabCls("masuk")}>Masuk</button>
          <button onClick={() => pilihTab("daftar")} className={tabCls("daftar")}>Daftar</button>
        </div>

        {tab === "masuk" ? (
          <form onSubmit={submitMasuk} className="flex flex-col gap-3">
            <input type="text" placeholder="Email" value={masuk.email} onChange={(e) => setMasuk({ ...masuk, email: e.target.value })} className={inputCls} />
            <input type="password" placeholder="Password" value={masuk.password} onChange={(e) => setMasuk({ ...masuk, password: e.target.value })} className={inputCls} />
            <button type="submit" className={btnCls}>Masuk</button>
            <p className="text-sm text-slate-600">Akun contoh: hirono@gmail.com / hirono123</p>
          </form>
        ) : (
          <form onSubmit={submitDaftar} className="flex flex-col gap-3">
            <input type="text" placeholder="Nama lengkap" value={daftar.nama} onChange={(e) => setDaftar({ ...daftar, nama: e.target.value })} className={inputCls} />
            <input type="text" placeholder="Email" value={daftar.email} onChange={(e) => setDaftar({ ...daftar, email: e.target.value })} className={inputCls} />
            <input type="password" placeholder="Password (minimal 6 karakter)" value={daftar.password} onChange={(e) => setDaftar({ ...daftar, password: e.target.value })} className={inputCls} />
            <input type="password" placeholder="Ulangi password" value={daftar.konfirmasi} onChange={(e) => setDaftar({ ...daftar, konfirmasi: e.target.value })} className={inputCls} />
            <button type="submit" className={btnCls}>Buat akun</button>
          </form>
        )}

        <p className={`mt-4 font-bold ${pesan.error ? "text-red-700" : "text-green-700"}`}>{pesan.teks}</p>
      </div>
    </main>
  );
}
