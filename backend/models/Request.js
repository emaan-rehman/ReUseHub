
const mongoose = require("mongoose");

const requestSchema = new mongoose.Schema({

    resourceId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Resource",
        required: true
    },

    requesterId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Student",
        default: null
    },

    requesterName: {
        type: String,
        required: true,
        trim: true
    },

    requestType: {
        type: String,
        enum: ["Borrow", "Exchange", "Free"],
        required: true
    },

    message: {
        type: String,
        trim: true,
        maxlength: [500, "Message cannot exceed 500 characters."],
        default: ""
    },

    status: {
        type: String,
        enum: ["Pending", "Approved", "Rejected", "Completed"],
        default: "Pending"
    }

}, { timestamps: true });

module.exports = mongoose.model("Request", requestSchema);
