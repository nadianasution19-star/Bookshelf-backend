import "dotenv/config";
import express from "express";
import cors from "cors";
import dashboardRouter from "./routes/dashboard.js";
import newsletterRouter from "./routes/newsletter.js";
import authRouter from "./routes/auth.js";
import booksRouter from "./routes/books.js";
import booksAdminRouter from "./routes/booksAdmin.js";
import reviewsRouter from "./routes/reviews.js";
import dashboard4 from "./routes/dashboard4.js";
import categoriesRouter from "./routes/categories.js";
import dashboard2 from "./routes/dashboard2.js";
import dashboard3 from "./routes/dashboard3.js";
import wishlistRouter from "./routes/wishlist.js";
import ordersRouter from "./routes/orders.js";


const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Cek server hidup: http://localhost:3000/api/health
app.get("/api/health", (req, res) => res.json({ status: "ok" }));

app.use("/api/dashboard", dashboardRouter);
app.use("/api/dashboard", dashboard2);
app.use("/api/dashboard", dashboard3);
app.use("/api/auth", authRouter);
app.use("/api/books", booksRouter);
app.use("/api/categories", categoriesRouter);
app.use("/api/wishlist", wishlistRouter);
app.use("/api/newsletter", newsletterRouter);
app.use("/api/books", booksAdminRouter);
app.use("/api/books", reviewsRouter);
app.use("/api/dashboard", dashboard4);
app.use("/api/orders", ordersRouter);

// Alamat /api/... yang tidak ada
app.use("/api", (req, res) => {
  res.status(404).json({ pesan: "Endpoint tidak ditemukan" });
});

// Penanganan error (harus 4 parameter dan di paling bawah)
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ pesan: "Terjadi kesalahan pada server" });
});

app.listen(PORT, () => {
  console.log(`Server berjalan di http://localhost:${PORT}`);
});