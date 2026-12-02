const db = require("../config/db");

// CREATE ORDER
const tambahPesanan = async (req, res) => {
  let connection;

  try {
    const { id_produk, jumlah } = req.body;

    if (
      !Number.isInteger(Number(id_produk)) ||
      Number(id_produk) <= 0 ||
      !Number.isInteger(Number(jumlah)) ||
      Number(jumlah) <= 0
    ) {
      return res.status(400).json({
        message: "Produk atau jumlah tidak valid.",
      });
    }

    connection = await db.getConnection();
    await connection.beginTransaction();

    const [products] = await connection.query(
      "SELECT * FROM produk WHERE id_produk = ? FOR UPDATE",
      [id_produk]
    );

    if (products.length === 0) {
      await connection.rollback();

      return res.status(404).json({
        message: "Produk tidak ditemukan.",
      });
    }

    const product = products[0];

    if (product.stok < Number(jumlah)) {
      await connection.rollback();

      return res.status(400).json({
        message: "Stok produk tidak mencukupi.",
      });
    }

    const totalHarga =
      Number(product.harga) * Number(jumlah);

    const [result] = await connection.query(
      `INSERT INTO pesanan
       (id_user, id_produk, jumlah, total_harga)
       VALUES (?, ?, ?, ?)`,
      [
        req.user.id_user,
        id_produk,
        jumlah,
        totalHarga,
      ]
    );

    await connection.query(
      "UPDATE produk SET stok = stok - ? WHERE id_produk = ?",
      [jumlah, id_produk]
    );

    await connection.commit();

    res.status(201).json({
      message: "Pesanan berhasil dibuat.",
      id_pesanan: result.insertId,
      total_harga: totalHarga,
    });
  } catch (error) {
    if (connection) {
      await connection.rollback();
    }

    res.status(500).json({
      message: error.message,
    });
  } finally {
    if (connection) {
      connection.release();
    }
  }
};

// GET ORDERS
const getPesanan = async (req, res) => {
  try {
    let sql = `
      SELECT
        p.*,
        u.username,
        pr.nama_produk
      FROM pesanan p
      JOIN users u ON p.id_user = u.id_user
      JOIN produk pr ON p.id_produk = pr.id_produk
    `;

    let params = [];

    if (req.user.role !== "admin") {
      sql += " WHERE p.id_user = ?";
      params.push(req.user.id_user);
    }

    sql += " ORDER BY p.id_pesanan DESC";

    const [orders] = await db.query(sql, params);

    res.json(orders);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// UPDATE ORDER STATUS
const updateStatus = async (req, res) => {
  const connection = await db.getConnection();

  try {
    const { status } = req.body;

    const allowedStatus = [
      "Menunggu",
      "Diproses",
      "Selesai",
      "Dibatalkan",
    ];

    if (!allowedStatus.includes(status)) {
      return res.status(400).json({
        message: "Status pesanan tidak valid.",
      });
    }

    await connection.beginTransaction();

    const [orders] = await connection.query(
      "SELECT * FROM pesanan WHERE id_pesanan = ? FOR UPDATE",
      [req.params.id]
    );

    if (orders.length === 0) {
      await connection.rollback();

      return res.status(404).json({
        message: "Pesanan tidak ditemukan.",
      });
    }

    const order = orders[0];

    if (order.status === "Dibatalkan" && status !== "Dibatalkan") {
      await connection.rollback();

      return res.status(400).json({
        message: "Pesanan yang dibatalkan tidak dapat diaktifkan kembali.",
      });
    }

    if (order.status !== "Dibatalkan" && status === "Dibatalkan") {
      await connection.query(
        "UPDATE produk SET stok = stok + ? WHERE id_produk = ?",
        [order.jumlah, order.id_produk]
      );
    }

    await connection.query(
      "UPDATE pesanan SET status = ? WHERE id_pesanan = ?",
      [status, req.params.id]
    );

    await connection.commit();

    res.json({
      message: "Status pesanan berhasil diperbarui.",
    });
  } catch (error) {
    await connection.rollback();

    res.status(500).json({
      message: error.message,
    });
  } finally {
    connection.release();
  }
};

// DELETE ORDER
const hapusPesanan = async (req, res) => {
  const connection = await db.getConnection();

  try {
    await connection.beginTransaction();

    const [orders] = await connection.query(
      "SELECT * FROM pesanan WHERE id_pesanan = ? FOR UPDATE",
      [req.params.id]
    );

    if (orders.length === 0) {
      await connection.rollback();

      return res.status(404).json({
        message: "Pesanan tidak ditemukan.",
      });
    }

    const order = orders[0];

    if (order.status !== "Dibatalkan") {
      await connection.query(
        "UPDATE produk SET stok = stok + ? WHERE id_produk = ?",
        [order.jumlah, order.id_produk]
      );
    }

    await connection.query(
      "DELETE FROM pesanan WHERE id_pesanan = ?",
      [req.params.id]
    );

    await connection.commit();

    res.json({
      message: "Pesanan berhasil dihapus.",
    });
  } catch (error) {
    await connection.rollback();

    res.status(500).json({
      message: error.message,
    });
  } finally {
    connection.release();
  }
};

module.exports = {
  tambahPesanan,
  getPesanan,
  updateStatus,
  hapusPesanan,
};
