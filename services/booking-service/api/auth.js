const express = require("express");
const bcrypt = require("bcrypt");
const pool = require("../db");

const router = express.Router();

/*
    POST /api/auth/register
*/
router.post("/register", async (req, res) => {

    try {

        const {
            email,
            password,
            full_name,
            phone
        } = req.body;

        if (!email || !password || !full_name) {
            return res.status(400).json({
                message: "Please fill in all required fields."
            });
        }

        const [existing] = await pool.query(
            "SELECT id FROM guests WHERE email = ?",
            [email]
        );

        if (existing.length > 0) {
            return res.status(409).json({
                message: "Email already registered."
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        await pool.query(
            `INSERT INTO guests
            (email,password_hash,full_name,phone)
            VALUES (?,?,?,?)`,
            [
                email,
                hashedPassword,
                full_name,
                phone || null
            ]
        );

        res.status(201).json({
            message: "Guest registered successfully."
        });

    } catch (err) {

        console.error(err);

        res.status(500).json({
            message: "Registration failed."
        });

    }

});

/*
    POST /api/auth/login
*/
router.post("/login", async (req, res) => {

    try {

        const {
            email,
            password
        } = req.body;

        const [rows] = await pool.query(
            "SELECT * FROM guests WHERE email=?",
            [email]
        );

        if (rows.length === 0) {

            return res.status(401).json({
                message: "Invalid email or password."
            });

        }

        const guest = rows[0];

        const validPassword = await bcrypt.compare(
            password,
            guest.password_hash
        );

        if (!validPassword) {

            return res.status(401).json({
                message: "Invalid email or password."
            });

        }

        res.json({
            message: "Login successful.",
            guest: {
                id: guest.id,
                full_name: guest.full_name,
                email: guest.email
            }
        });

    } catch (err) {

        console.error(err);

        res.status(500).json({
            message: "Login failed."
        });

    }

});

module.exports = router;