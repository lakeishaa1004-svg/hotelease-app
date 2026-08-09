const express = require("express");
const cors = require("cors");
const pool = require("./db");
const authRoutes = require("./api/auth");
const path = require("path");

const logger = require("./config/logger");
const morganMiddleware = require("./config/morganLogger");

const {
  metricsMiddleware,
  getMetrics,
  getMetricsJSON
} = require("./config/metrics");

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());
app.use(morganMiddleware);
app.use(metricsMiddleware);
app.use(metricsMiddleware);
app.use(express.static(path.join(__dirname, "public")));

app.use("/api/auth", authRoutes);

// Prometheus metrics
app.get("/metrics", async (req, res) => {
  res.set("Content-Type", "text/plain; version=0.0.4");
  res.send(await getMetrics());
});

// JSON metrics for dashboard
app.get("/metrics/json", async (req, res) => {
  res.json(await getMetricsJSON());
});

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
