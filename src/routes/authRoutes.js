
const express = require("express");
const router = express.Router();

const {
  register,
  login,
  getProfile,
  logout,
} = require("../controllers/authController");

const verifyToken = require("../middleware/auth");

/**
 * @swagger
 * tags:
 *   name: Authentication
 *   description: API untuk registrasi dan autentikasi pengguna
 */

/**
 * @swagger
 * /api/register:
 *   post:
 *     summary: Mendaftarkan akun baru
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - username
 *               - email
 *               - password
 *             properties:
 *               username:
 *                 type: string
 *                 example: pengguna
 *               email:
 *                 type: string
 *                 example: pengguna@gmail.com
 *               password:
 *                 type: string
 *                 example: password123
 *     responses:
 *       201:
 *         description: Registrasi berhasil
 *       400:
 *         description: Data tidak valid
 *       409:
 *         description: Email sudah digunakan
 */
router.post("/register", register);

/**
 * @swagger
 * /api/login:
 *   post:
 *     summary: Login pengguna
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 example: pengguna@gmail.com
 *               password:
 *                 type: string
 *                 example: password123
 *     responses:
 *       200:
 *         description: Login berhasil
 *       401:
 *         description: Email atau password salah
 */
router.post("/login", login);

/**
 * @swagger
 * /api/profile:
 *   get:
 *     summary: Melihat profil pengguna
 *     tags: [Authentication]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Profil berhasil ditampilkan
 *       401:
 *         description: Token tidak valid
 */
router.get("/profile", verifyToken, getProfile);

/**
 * @swagger
 * /api/logout:
 *   post:
 *     summary: Logout pengguna
 *     tags: [Authentication]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Logout berhasil
 *       401:
 *         description: Token tidak valid
 */
router.post("/logout", verifyToken, logout);

module.exports = router;
