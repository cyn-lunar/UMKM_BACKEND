const express = require("express");
const router = express.Router();

const {
  tambahPesanan,
  getPesanan,
  updateStatus,
  hapusPesanan,
} = require("../controllers/pesananController");

const verifyToken = require("../middleware/auth");
const verifyAdmin = require("../middleware/role");

// Melihat pesanan
router.get("/", verifyToken, getPesanan);

// Membuat pesanan
router.post("/", verifyToken, tambahPesanan);

// Mengubah status pesanan (khusus admin)
router.put("/:id/status", verifyToken, verifyAdmin, updateStatus);

// Menghapus pesanan (khusus admin)
router.delete("/:id", verifyToken, verifyAdmin, hapusPesanan);

module.exports = router;
