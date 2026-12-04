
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

/**
 * @swagger
 * tags:
 *   name: Produk
 *   description: Pengelolaan data produk AT Store
 */

/**
 * @swagger
 * /api/produk:
 *   get:
 *     summary: Menampilkan semua produk
 *     tags: [Produk]
 *     responses:
 *       200:
 *         description: Berhasil menampilkan daftar produk
 */
router.get("/", getProduk);

/**
 * @swagger
 * /api/produk/{id}:
 *   get:
 *     summary: Menampilkan detail produk
 *     tags: [Produk]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID produk
 *     responses:
 *       200:
 *         description: Berhasil menampilkan detail produk
 *       404:
 *         description: Produk tidak ditemukan
 */
router.get("/:id", getProdukById);

/**
 * @swagger
 * /api/produk:
 *   post:
 *     summary: Menambahkan produk baru (Admin)
 *     tags: [Produk]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               nama_produk:
 *                 type: string
 *               harga:
 *                 type: number
 *               stok:
 *                 type: integer
 *               deskripsi:
 *                 type: string
 *               gambar:
 *                 type: string
 *                 format: binary
 *     responses:
 *       201:
 *         description: Produk berhasil ditambahkan
 *       401:
 *         description: Token tidak valid
 *       403:
 *         description: Akses hanya untuk admin
 */
router.post(
  "/",
  verifyToken,
  verifyAdmin,
  upload.single("gambar"),
  tambahProduk
);

/**
 * @swagger
 * /api/produk/{id}:
 *   put:
 *     summary: Mengubah data produk (Admin)
 *     tags: [Produk]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID produk
 *     requestBody:
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               nama_produk:
 *                 type: string
 *               harga:
 *                 type: number
 *               stok:
 *                 type: integer
 *               deskripsi:
 *                 type: string
 *               gambar:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200:
 *         description: Produk berhasil diperbarui
 *       401:
 *         description: Token tidak valid
 *       403:
 *         description: Akses hanya untuk admin
 *       404:
 *         description: Produk tidak ditemukan
 */
router.put(
  "/:id",
  verifyToken,
  verifyAdmin,
  upload.single("gambar"),
  updateProduk
);

/**
 * @swagger
 * /api/produk/{id}:
 *   delete:
 *     summary: Menghapus produk (Admin)
 *     tags: [Produk]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID produk
 *     responses:
 *       200:
 *         description: Produk berhasil dihapus
 *       401:
 *         description: Token tidak valid
 *       403:
 *         description: Akses hanya untuk admin
 *       404:
 *         description: Produk tidak ditemukan
 */
router.delete(
  "/:id",
  verifyToken,
  verifyAdmin,
  hapusProduk
);

module.exports = router;
