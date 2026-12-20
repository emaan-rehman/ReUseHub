
const mongoose = require("mongoose");

function connectDB() {
    mongoose.connect(process.env.MONGO_URI)
        .then(() => {
            console.log("MongoDB Connected Successfully!");
        })
        .catch((error) => {
            console.log("MongoDB Connection Error:", error);
        });
}

module.exports = connectDB;
