
const express = require("express");
const router = express.Router();

const Student = require("../models/Student");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");


// Student Registration
router.post("/register", async (req, res) => {

    try {

        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                message: "All fields are required."
            });
        }

        if (password.length < 6) {
            return res.status(400).json({
                message: "Password must be at least 6 characters."
            });
        }

        const cleanEmail = email.toLowerCase().trim();

        const existingStudent = await Student.findOne({
            email: cleanEmail
        });

        if (existingStudent) {
            return res.status(409).json({
                message: "Email is already registered."
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const student = new Student({
            name: name.trim(),
            email: cleanEmail,
            password: hashedPassword
        });

        await student.save();

        res.status(201).json({
            message: "Registration successful!"
        });

    } catch (error) {

        if (error.code === 11000) {
            return res.status(409).json({
                message: "Email is already registered."
            });
        }

        res.status(500).json({
            message: "Registration failed."
        });

    }

});


// Student Login
router.post("/login", (req, res) => {

    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({
            message: "Email and password are required."
        });
    }

    Student.findOne({
        email: email.toLowerCase().trim()
    })
        .then((student) => {

            if (!student) {
                return res.status(401).json({
                    message: "Invalid email or password."
                });
            }

            return bcrypt.compare(password, student.password)
                .then((isValidPassword) => {

                    if (!isValidPassword) {
                        return res.status(401).json({
                            message: "Invalid email or password."
                        });
                    }

                    const token = jwt.sign(
                        {
                            studentId: student._id,
                            role: "student"
                        },
                        process.env.JWT_SECRET,
                        { expiresIn: "2h" }
                    );

                    res.cookie("studentToken", token, {
                        httpOnly: true,
                        secure: process.env.NODE_ENV === "production",
                        sameSite: "lax",
                        maxAge: 2 * 60 * 60 * 1000,
                        path: "/"
                    });

                    res.json({
                        message: "Login successful!",
                        student: {
                            id: student._id,
                            name: student.name,
                            email: student.email
                        }
                    });

                });

        })
        .catch((error) => {

            res.status(500).json({
                message: "Login failed."
            });

        });

});

// Check Student Login Status
router.get("/me", (req, res) => {

    const token = req.cookies.studentToken;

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

        if (decoded.role !== "student") {
            return res.status(403).json({
                authenticated: false
            });
        }

        Student.findById(decoded.studentId)
            .select("-password")
            .then((student) => {

                if (!student) {
                    return res.status(401).json({
                        authenticated: false
                    });
                }

                res.json({
                    authenticated: true,
                    student
                });

            });

    } catch (error) {

        res.status(401).json({
            authenticated: false
        });

    }

});

// Student Logout
router.post("/logout", (req, res) => {

    res.clearCookie("studentToken", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/"
    });

    res.json({
        message: "Logged out successfully!"
    });

});

module.exports = router;
