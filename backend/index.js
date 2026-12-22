const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");

require("dotenv").config();

const connectDB = require("./connection");

const resourceRoutes = require("./routes/resourceRoutes");
const requestRoutes = require("./routes/requestRoutes");
const categoryRoutes = require("./routes/categoryRoutes");
const authRoutes = require("./routes/authRoutes");
const studentAuthRoutes = require("./routes/studentAuthRoutes");
const app = express();

// Middleware
app.use(cors({
    origin: "http://localhost:3000",
    credentials: true
}));

app.use(express.json());
app.use(cookieParser());

// MongoDB Connection
connectDB();

// Authentication Routes
app.use("/api/auth", authRoutes);
// Student Authentication Routes
app.use("/api/student-auth", studentAuthRoutes);
// Resource Routes
app.use("/api/resources", resourceRoutes);

// Request Routes
app.use("/api/requests", requestRoutes);

// Category Routes
app.use("/api/categories", categoryRoutes);

// Home Route
app.get("/", (req, res) => {
    res.send("Welcome to ReUseHub Backend API!");
});

// Test Route
app.get("/test", (req, res) => {
    res.json({
        message: "ReUseHub Backend is Working Successfully!"
    });
});

// Start Server
const PORT = process.env.PORT || 3001;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});