const express = require("express");
const router = express.Router();

const {
  getProduk,
  getProdukById,
  tambahProduk,
  updateProduk,
  hapusProduk,
} = require("../controllers/produkController");

const verifyToken = require("../middleware/auth");
const verifyAdmin = require("../middleware/role");
const upload = require("../middleware/upload");

router.get("/", getProduk);
router.get("/:id", getProdukById);

router.post(
  "/",
  verifyToken,
  verifyAdmin,
  upload.single("gambar"),
  tambahProduk
);

router.put(
  "/:id",
  verifyToken,
  verifyAdmin,
  upload.single("gambar"),
  updateProduk
);

router.delete(
  "/:id",
  verifyToken,
  verifyAdmin,
  hapusProduk
);

module.exports = router;
