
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

/**
 * @swagger
 * tags:
 *   name: Pesanan
 *   description: Pengelolaan pesanan AT Store
 */

/**
 * @swagger
 * /api/pesanan:
 *   get:
 *     summary: Menampilkan daftar pesanan
 *     tags: [Pesanan]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Berhasil menampilkan daftar pesanan
 *       401:
 *         description: Token tidak valid
 */
router.get("/", verifyToken, getPesanan);

/**
 * @swagger
 * /api/pesanan:
 *   post:
 *     summary: Membuat pesanan baru
 *     tags: [Pesanan]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               id_produk:
 *                 type: integer
 *               jumlah:
 *                 type: integer
 *             required:
 *               - id_produk
 *               - jumlah
 *     responses:
 *       201:
 *         description: Pesanan berhasil dibuat
 *       400:
 *         description: Data pesanan tidak valid
 *       401:
 *         description: Token tidak valid
 */
router.post("/", verifyToken, tambahPesanan);

/**
 * @swagger
 * /api/pesanan/{id}/status:
 *   put:
 *     summary: Mengubah status pesanan (Admin)
 *     tags: [Pesanan]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID pesanan
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               status:
 *                 type: string
 *                 enum:
 *                   - Menunggu
 *                   - Diproses
 *                   - Selesai
 *                   - Dibatalkan
 *     responses:
 *       200:
 *         description: Status pesanan berhasil diperbarui
 *       401:
 *         description: Token tidak valid
 *       403:
 *         description: Akses hanya untuk admin
 *       404:
 *         description: Pesanan tidak ditemukan
 */
router.put("/:id/status", verifyToken, verifyAdmin, updateStatus);

/**
 * @swagger
 * /api/pesanan/{id}:
 *   delete:
 *     summary: Menghapus pesanan (Admin)
 *     tags: [Pesanan]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID pesanan
 *     responses:
 *       200:
 *         description: Pesanan berhasil dihapus
 *       401:
 *         description: Token tidak valid
 *       403:
 *         description: Akses hanya untuk admin
 *       404:
 *         description: Pesanan tidak ditemukan
 */
router.delete("/:id", verifyToken, verifyAdmin, hapusPesanan);

module.exports = router;
