const express = require("express");
const router = express.Router();

const {
  register,
  login,
  getProfile,
  logout,
} = require("../controllers/authController");

const verifyToken = require("../middleware/auth");

router.post("/register", register);
router.post("/login", login);
router.get("/profile", verifyToken, getProfile);
router.post("/logout", verifyToken, logout);

module.exports = router;
