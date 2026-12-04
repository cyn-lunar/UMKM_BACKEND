
const db = require("../config/db");
const cloudinary = require("../config/cloudinary");

// Upload gambar ke Cloudinary
const uploadImage = async (file) => {
  if (!file) return null;

  return new Promise((resolve, reject) => {
    cloudinary.uploader.upload_stream(
      {
        folder: "at-store/produk",
        resource_type: "image",
      },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      }
    ).end(file.buffer);
  });
};

// Hapus gambar dari Cloudinary
const removeImage = async (image) => {
  if (!image) return;

  try {
    const url = new URL(image);
    if (!url.hostname.endsWith("cloudinary.com")) return;

    const parts = url.pathname.split("/");
    const uploadIndex = parts.indexOf("upload");

    if (uploadIndex === -1) return;

    const publicId = parts
      .slice(uploadIndex + 2)
      .join("/")
      .replace(/\.[^/.]+$/, "");

    if (publicId) {
      await cloudinary.uploader.destroy(publicId, {
        resource_type: "image",
      });
    }
  } catch (error) {
    console.error("Gagal menghapus gambar:", error.message);
  }
};

// GET ALL PRODUCTS
const getProduk = async (req, res) => {
  try {
    const [products] = await db.query(
      "SELECT * FROM produk ORDER BY id_produk DESC"
    );

    res.json(products);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET PRODUCT DETAIL
const getProdukById = async (req, res) => {
  try {
    const [products] = await db.query(
      "SELECT * FROM produk WHERE id_produk = ?",
      [req.params.id]
    );

    if (products.length === 0) {
      return res.status(404).json({
        message: "Produk tidak ditemukan.",
      });
    }

    res.json(products[0]);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ADD PRODUCT
const tambahProduk = async (req, res) => {
  try {
    const { nama_produk, harga, stok, deskripsi } = req.body;

    if (!nama_produk || harga == null || stok == null) {
      return res.status(400).json({
        message: "Nama, harga, dan stok wajib diisi.",
      });
    }

    if (
      !Number.isFinite(Number(harga)) ||
      Number(harga) < 0 ||
      !Number.isInteger(Number(stok)) ||
      Number(stok) < 0
    ) {
      return res.status(400).json({
        message: "Harga atau stok tidak valid.",
      });
    }

    const uploaded = req.file
      ? await uploadImage(req.file)
      : null;

    const gambar = uploaded ? uploaded.secure_url : null;

    const [result] = await db.query(
      `INSERT INTO produk
       (nama_produk, harga, stok, deskripsi, gambar)
       VALUES (?, ?, ?, ?, ?)`,
      [nama_produk, harga, stok, deskripsi || "", gambar]
    );

    res.status(201).json({
      message: "Produk berhasil ditambahkan.",
      id_produk: result.insertId,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// UPDATE PRODUCT
const updateProduk = async (req, res) => {
  try {
    const { nama_produk, harga, stok, deskripsi } = req.body;

    const [products] = await db.query(
      "SELECT * FROM produk WHERE id_produk = ?",
      [req.params.id]
    );

    if (products.length === 0) {
      return res.status(404).json({
        message: "Produk tidak ditemukan.",
      });
    }

    const oldProduct = products[0];
    const newHarga = harga ?? oldProduct.harga;
    const newStok = stok ?? oldProduct.stok;

    if (
      !Number.isFinite(Number(newHarga)) ||
      Number(newHarga) < 0 ||
      !Number.isInteger(Number(newStok)) ||
      Number(newStok) < 0
    ) {
      return res.status(400).json({
        message: "Harga atau stok tidak valid.",
      });
    }

    const uploaded = req.file
      ? await uploadImage(req.file)
      : null;

    const gambar = uploaded
      ? uploaded.secure_url
      : oldProduct.gambar;

    await db.query(
      `UPDATE produk SET
       nama_produk = ?,
       harga = ?,
       stok = ?,
       deskripsi = ?,
       gambar = ?
       WHERE id_produk = ?`,
      [
        nama_produk ?? oldProduct.nama_produk,
        newHarga,
        newStok,
        deskripsi ?? oldProduct.deskripsi,
        gambar,
        req.params.id,
      ]
    );

    if (uploaded && oldProduct.gambar) {
      await removeImage(oldProduct.gambar);
    }

    res.json({
      message: "Produk berhasil diperbarui.",
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// DELETE PRODUCT
const hapusProduk = async (req, res) => {
  try {
    const [products] = await db.query(
      "SELECT * FROM produk WHERE id_produk = ?",
      [req.params.id]
    );

    if (products.length === 0) {
      return res.status(404).json({
        message: "Produk tidak ditemukan.",
      });
    }

    await db.query(
      "DELETE FROM produk WHERE id_produk = ?",
      [req.params.id]
    );

    await removeImage(products[0].gambar);

    res.json({
      message: "Produk berhasil dihapus.",
    });
  } catch (error) {
    if (error.code === "ER_ROW_IS_REFERENCED_2") {
      return res.status(409).json({
        message: "Produk sudah memiliki riwayat pesanan dan tidak dapat dihapus.",
      });
    }

    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getProduk,
  getProdukById,
  tambahProduk,
  updateProduk,
  hapusProduk,
};
