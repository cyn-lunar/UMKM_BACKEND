require("dotenv").config();

const app = require("./src/app");
const db = require("./src/config/db");

const PORT = process.env.PORT || 8000;

const startServer = async () => {
  try {
    await db.query("SELECT 1");

    console.log("Database MySQL berhasil terhubung.");

    app.listen(PORT, () => {
      console.log(`Server ATK Store berjalan di http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Gagal menghubungkan database:", error.message);
    process.exit(1);
  }
};

startServer();
