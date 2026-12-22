
const mongoose = require("mongoose");

const resourceSchema = new mongoose.Schema({

    title: {
        type: String,
        required: true,
        trim: true,
        maxlength: 100
    },

    categoryId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Category",
        required: true
    },

    description: {
        type: String,
        required: true,
        trim: true,
        maxlength: 2000
    },

    condition: {
        type: String,
        enum: ["New", "Good", "Fair"],
        required: true
    },

    sharingType: {
        type: String,
        enum: ["Free", "Borrow", "Exchange"],
        required: true
    },

    ownerName: {
        type: String,
        required: true,
        trim: true,
        maxlength: 100
    },

    ownerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Student",
        default: null
    },

    contact: {
        type: String,
        required: true,
        trim: true,
        maxlength: 100
    },

    availability: {
        type: String,
        enum: ["Available", "Reserved", "Unavailable"],
        default: "Available"
    },

    imageUrl: {
        type: String,
        default: ""
    },

    imagePublicId: {
        type: String,
        default: ""
    }

}, { timestamps: true });

module.exports = mongoose.model("Resource", resourceSchema);
