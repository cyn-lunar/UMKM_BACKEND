const express = require("express");
const cors = require("cors");
const path = require("path");

const authRoutes = require("./routes/authRoutes");
const produkRoutes = require("./routes/produkRoutes");
const pesananRoutes = require("./routes/pesananRoutes");

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Menampilkan gambar dari folder uploads
app.use(
  "/uploads",
  express.static(path.join(__dirname, "../uploads"))
);

// Halaman utama untuk mengecek server
app.get("/", (req, res) => {
  res.json({
    message: "API ATK Store berhasil dijalankan!",
  });
});

// Routes API
app.use("/api", authRoutes);
app.use("/api/produk", produkRoutes);
app.use("/api/pesanan", pesananRoutes);

// Penanganan error
app.use((error, req, res, next) => {
  res.status(400).json({
    message: error.message || "Terjadi kesalahan.",
  });
});

module.exports = app;
