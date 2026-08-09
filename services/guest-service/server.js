const express = require("express");
const cors = require("cors");
const pool = require("./db");
const authRoutes = require("./api/auth");

const logger = require("./config/logger");
const morganMiddleware = require("./config/morganLogger");

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Log every HTTP request through Morgan -> Winston
app.use(morganMiddleware);

app.use("/api/auth", authRoutes);

// Health check
app.get("/health", async (req, res) => {
  try {
    await pool.query("SELECT 1");

    res.json({
      status: "healthy",
      service: "guest-service",
      hotel: "The Resign"
    });

  } catch (err) {
    logger.error("Guest service health check failed", {
      error: err.message,
      code: err.code
    });

    res.status(500).json({
      status: "unhealthy",
      error: err.message
    });
  }
});

app.listen(PORT, "0.0.0.0", () => {
  logger.info(`Guest service started on port ${PORT}`);
});