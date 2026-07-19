const express = require("express");
const cors = require("cors");
const pool = require("./db");
const authRoutes = require("./api/auth");

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

app.use("/api/auth", authRoutes);

app.get("/health", async (req, res) => {
  try {
    await pool.query("SELECT 1");

    res.json({
      status: "healthy",
      service: "guest-service",
      hotel: "The Resign"
    });

  } catch (err) {

    res.status(500).json({
      status: "unhealthy",
      error: err.message
    });

  }
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Guest Service running on port ${PORT}`);
});