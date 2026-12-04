
const express = require("express");
const cors = require("cors");
const path = require("path");

const swaggerJsDoc = require("swagger-jsdoc");
const swaggerUi = require("swagger-ui-express");

const authRoutes = require("./routes/authRoutes");
const produkRoutes = require("./routes/produkRoutes");
const pesananRoutes = require("./routes/pesananRoutes");

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Konfigurasi Swagger
const swaggerOptions = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "AT Store API",
      version: "1.0.0",
      description: "Dokumentasi API aplikasi AT Store",
    },
    servers: [
      {
        url: process.env.API_URL || "http://localhost:8000",
        description: "API Server",
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
        },
      },
    },
  },
  apis: [path.join(__dirname, "routes/*.js")],
};

const swaggerDocs = swaggerJsDoc(swaggerOptions);

app.get("/api-docs.json", (req, res) => {
  res.json(swaggerDocs);
});

// Halaman dokumentasi Swagger
app.use(
  "/api-docs",
  swaggerUi.serve,
  swaggerUi.setup(swaggerDocs)
);

// Folder uploads lama
app.use(
  "/uploads",
  express.static(path.join(__dirname, "../uploads"))
);

// Halaman utama
app.get("/", (req, res) => {
  res.json({
    message: "API AT Store berhasil dijalankan!",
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
