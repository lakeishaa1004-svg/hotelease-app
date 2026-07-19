const express = require("express");
const cors = require("cors");
const pool = require("./db");

const app = express();
const PORT = process.env.PORT || 3003;

app.use(cors());
app.use(express.json());

app.get("/health", async (req, res) => {
    try {
        await pool.query("SELECT 1");

        res.json({
            status: "healthy",
            service: "booking-service",
            hotel: "The Resign"
        });

    } catch (err) {

        res.status(500).json({
            status: "unhealthy",
            error: err.message
        });

    }
});

app.get("/api/bookings", async (req, res) => {

    try {

        const [bookings] = await pool.query(`
            SELECT *
            FROM bookings
            ORDER BY id DESC
        `);

        res.json({
            hotel: "The Resign",
            count: bookings.length,
            bookings
        });

    } catch (err) {

        res.status(500).json({
            message: "Unable to retrieve bookings",
            error: err.message
        });

    }

});

app.listen(PORT, "0.0.0.0", () => {
    console.log(`Booking Service running on port ${PORT}`);
});