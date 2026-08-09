const express = require("express");
const cors = require("cors");
const pool = require("./db");

const app = express();
const PORT = process.env.PORT || 3002;

app.use(cors());
app.use(express.json());

function validateRating(rating) {
    if (rating === undefined || rating === null) {
        return {
            valid: false,
            error: "Rating is required"
        };
    }

    if (typeof rating !== "number") {
        return {
            valid: false,
            error: "Rating must be a number"
        };
    }

    if (!Number.isInteger(rating)) {
        return {
            valid: false,
            error: "Rating must be a whole number"
        };
    }

    if (rating < 1 || rating > 10) {
        return {
            valid: false,
            error: "Rating must be between 1 and 5"
        };
    }

    return {
        valid: true
    };
}

app.get("/health", async (req, res) => {
    try {
        await pool.query("SELECT 1");

        res.json({
            status: "healthy",
            service: "room-service",
            hotel: "The Resign"
        });

    } catch (err) {
        res.status(500).json({
            status: "unhealthy",
            error: err.message
        });
    }
});

app.get("/api/rooms", async (req, res) => {
    try {
        const [rooms] = await pool.query(`
            SELECT
                id,
                room_name,
                room_type,
                price_per_night,
                capacity,
                availability,
                description,
                image,
                rating
            FROM rooms
            ORDER BY price_per_night ASC
        `);

        res.json({
            hotel: "The Resign",
            count: rooms.length,
            rooms
        });

    } catch (err) {
        res.status(500).json({
            message: "Unable to retrieve rooms",
            error: err.message
        });
    }
});

if (process.env.NODE_ENV !== "test") {
    app.listen(PORT, "0.0.0.0", () => {
        console.log(`Room Service running on port ${PORT}`);
    });
}

if (process.env.NODE_ENV === "test") {
    module.exports = { validateRating };
}
