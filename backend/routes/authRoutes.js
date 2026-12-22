
const express = require("express");
const router = express.Router();

const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// Cookie settings
const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 2 * 60 * 60 * 1000,
    path: "/"
};

// Admin Login
router.post("/login", async (req, res) => {
    try {
        const { username, password } = req.body;

        if (
            username !== process.env.ADMIN_USERNAME ||
            !password
        ) {
            return res.status(401).json({
                message: "Invalid username or password."
            });
        }

        const isValidPassword = await bcrypt.compare(
            password,
            process.env.ADMIN_PASSWORD_HASH
        );

        if (!isValidPassword) {
            return res.status(401).json({
                message: "Invalid username or password."
            });
        }

        const token = jwt.sign(
            { role: "admin" },
            process.env.JWT_SECRET,
            { expiresIn: "2h" }
        );

        res.cookie("token", token, cookieOptions);

        return res.json({
            authenticated: true,
            message: "Login successful!"
        });

    } catch (error) {
        return res.status(500).json({
            message: "Login failed."
        });
    }
});

// Check Admin Login
router.get("/me", (req, res) => {
    const token = req.cookies.token;

    if (!token) {
        return res.status(401).json({
            authenticated: false
        });
    }

    try {
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        if (decoded.role !== "admin") {
            return res.status(403).json({
                authenticated: false
            });
        }

        return res.json({
            authenticated: true,
            role: "admin"
        });

    } catch (error) {
        return res.status(401).json({
            authenticated: false
        });
    }
});

// Admin Logout
router.post("/logout", (req, res) => {
    res.clearCookie("token", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/"
    });

    return res.json({
        message: "Logged out successfully!"
    });
});

module.exports = router;
