// POST /api/newsletter { email } -> { error } (error = null kalau berhasil)
// menyimpan ke bqckend
export async function subscribe(email) {
  try {
    const res = await fetch("/api/newsletter", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    const data = await res.json();
    return { error: res.ok ? null : data.pesan };
  } catch {
    return { error: "Tidak bisa terhubung ke server." };
  }
}