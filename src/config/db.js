
const mysql = require("mysql2/promise");
const fs = require("fs");
const path = require("path");
require("dotenv").config();

// Membaca sertifikat CA untuk koneksi Aiven
const caPath = path.join(__dirname, "../../ca.pem");

const sslCa = process.env.DB_SSL_CA ||
  (fs.existsSync(caPath)
    ? fs.readFileSync(caPath, "utf8")
    : undefined);

const db = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: Number(process.env.DB_PORT) || 27451,

  ssl: sslCa
    ? {
        ca: sslCa,
        rejectUnauthorized: true,
      }
    : undefined,

  waitForConnections: true,
  connectionLimit: 10,
});

module.exports = db;
