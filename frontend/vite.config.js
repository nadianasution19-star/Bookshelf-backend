import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  base: process.env.VITE_BASE || "/",
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    // Saat backend sudah jalan, aktifkan proxy ini supaya fetch("/api/...") diteruskan ke server:
    proxy: { "/api": "http://localhost:3000" },
  },
});
