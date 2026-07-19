const express = require("express");
const cors = require("cors");
const pool = require("./db");
const authRoutes = require("./api/auth");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static("public"));

app.use("/api/auth", authRoutes);

app.get("/health", async (req, res) => {
  try {
    await pool.query("SELECT 1");

    res.status(200).json({
      status: "healthy",
      service: "hotelease-backend",
      hotel: "The Resign",
      database: "connected"
    });
  } catch (error) {
    res.status(503).json({
      status: "unhealthy",
      service: "hotelease-backend",
      database: "disconnected",
      error: error.message
    });
  }
});

app.get("/api/rooms", async (req, res) => {
  try {
    const [rooms] = await pool.query(
      `SELECT
        id,
        room_name,
        room_type,
        price_per_night,
        capacity,
        availability,
        description,
        image
       FROM rooms
       ORDER BY price_per_night ASC`
    );

    res.status(200).json({
      hotel: "The Resign",
      count: rooms.length,
      rooms
    });
  } catch (error) {
    console.error("Failed to retrieve rooms:", error);

    res.status(500).json({
      message: "Unable to retrieve hotel rooms",
      error: error.message
    });
  }
});

app.use((req, res) => {
  res.status(404).json({
    message: "Route not found"
  });
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`HotelEase backend running on port ${PORT}`);
});