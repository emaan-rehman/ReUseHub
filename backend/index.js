
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const connectDB = require("./connection");

const resourceRoutes = require("./routes/resourceRoutes");
const requestRoutes = require("./routes/requestRoutes");
const categoryRoutes = require("./routes/categoryRoutes");
const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB Connection
connectDB();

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
