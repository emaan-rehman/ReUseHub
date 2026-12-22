
const express = require("express");
const router = express.Router();

const jwt = require("jsonwebtoken");

const Request = require("../models/Request");
const Resource = require("../models/Resource");
const Student = require("../models/Student");

const verifyAdmin = require("../middleware/authMiddleware");
const verifyStudent = require("../middleware/studentAuthMiddleware");


// Identify Logged-in Student or Admin (Admin First)
async function identifyUser(req, res, next) {

    try {

        const adminToken = req.cookies.token;

        // Check Admin Login First
        if (adminToken) {

            try {

                const decoded = jwt.verify(
                    adminToken,
                    process.env.JWT_SECRET
                );

                if (decoded.role === "admin") {

                    req.user = {
                        role: "admin"
                    };

                    return next();

                }

            } catch (error) {
                // Continue checking student login
            }

        }

        // Check Student Login
        const studentToken = req.cookies.studentToken;

        if (studentToken) {

            try {

                const decoded = jwt.verify(
                    studentToken,
                    process.env.JWT_SECRET
                );

                if (decoded.role === "student") {

                    const student = await Student.findById(
                        decoded.studentId
                    );

                    if (!student) {
                        return res.status(401).json({
                            message: "Student account not found."
                        });
                    }

                    req.user = {
                        role: "student",
                        studentId: student._id
                    };

                    return next();

                }

            } catch (error) {

                return res.status(401).json({
                    message: "Invalid or expired login session."
                });

            }

        }

        return res.status(401).json({
            message: "Please login first."
        });

    } catch (error) {

        return res.status(500).json({
            message: "Authentication failed."
        });

    }

}



// 1. GET - Get All Requests (Admin Only)
router.get("/", verifyAdmin, (req, res) => {

    Request.find()
        .populate("resourceId")
        .populate("requesterId", "name email")
        .then((requests) => {
            res.json(requests);
        })
        .catch((error) => {
            res.status(500).json({
                message: error.message
            });
        });

});



// 2. GET - Get Student's Sent Requests
router.get("/sent", verifyStudent, (req, res) => {

    Request.find({
        requesterId: req.student.studentId
    })
        .populate("resourceId")
        .then((requests) => {
            res.json(requests);
        })
        .catch((error) => {
            res.status(500).json({
                message: error.message
            });
        });

});



// 3. GET - Get Incoming Requests for Student's Resources
router.get("/incoming", verifyStudent, (req, res) => {

    Resource.find({
        ownerId: req.student.studentId
    })
        .then((resources) => {

            const resourceIds = resources.map(
                resource => resource._id
            );

            return Request.find({
                resourceId: { $in: resourceIds }
            })
                .populate("resourceId")
                .populate("requesterId", "name email");

        })
        .then((requests) => {
            res.json(requests);
        })
        .catch((error) => {
            res.status(500).json({
                message: error.message
            });
        });

});



// 4. GET - Get Single Request (Owner, Requester or Admin)
router.get("/:id", identifyUser, (req, res) => {

    Request.findById(req.params.id)
        .populate("resourceId")
        .populate("requesterId", "name email")
        .then((request) => {

            if (!request) {
                return res.status(404).json({
                    message: "Request not found."
                });
            }

            const isAdmin = req.user.role === "admin";

            const isRequester =
                req.user.role === "student" &&
                request.requesterId &&
                request.requesterId._id.toString() ===
                req.user.studentId.toString();

            const isOwner =
                req.user.role === "student" &&
                request.resourceId &&
                request.resourceId.ownerId &&
                request.resourceId.ownerId.toString() ===
                req.user.studentId.toString();

            if (!isAdmin && !isRequester && !isOwner) {
                return res.status(403).json({
                    message: "You cannot view this request."
                });
            }

            res.json(request);

        })
        .catch((error) => {
            res.status(400).json({
                message: error.message
            });
        });

});



// 5. POST - Submit New Request (Logged-in Students)
router.post("/", verifyStudent, (req, res) => {

    Resource.findById(req.body.resourceId)
        .then((resource) => {

            if (!resource) {
                return res.status(404).json({
                    message: "Resource not found."
                });
            }

            if (resource.availability !== "Available") {
                return res.status(400).json({
                    message: "This resource is not available."
                });
            }

            if (
                resource.ownerId &&
                resource.ownerId.toString() ===
                req.student.studentId.toString()
            ) {
                return res.status(400).json({
                    message: "You cannot request your own resource."
                });
            }

            if (resource.sharingType !== req.body.requestType) {
                return res.status(400).json({
                    message: "Request type does not match sharing type."
                });
            }

            return Student.findById(req.student.studentId)
                .then((student) => {

                    if (!student) {
                        return res.status(404).json({
                            message: "Student account not found."
                        });
                    }

                    const newRequest = new Request({

                        resourceId: req.body.resourceId,
                        requesterId: student._id,
                        requesterName: student.name,
                        requestType: req.body.requestType,
                        message: req.body.message || ""

                    });

                    return newRequest.save();

                });

        })
        .then((request) => {

            if (!request) return;

            res.status(201).json({
                message: "Request submitted successfully!",
                request: request
            });

        })
        .catch((error) => {
            res.status(400).json({
                message: error.message
            });
        });

});



// 6. PUT - Approve, Reject or Complete Request
// Resource Owner or Admin Only
router.put("/:id/status", identifyUser, (req, res) => {

    const newStatus = req.body.status;

    if (!["Approved", "Rejected", "Completed"].includes(newStatus)) {
        return res.status(400).json({
            message: "Invalid request status."
        });
    }

    Request.findById(req.params.id)
        .populate("resourceId")
        .then((request) => {

            if (!request) {
                return res.status(404).json({
                    message: "Request not found."
                });
            }

            if (!request.resourceId) {
                return res.status(404).json({
                    message: "Associated resource not found."
                });
            }

            const isAdmin = req.user.role === "admin";

            const isOwner =
                req.user.role === "student" &&
                request.resourceId.ownerId &&
                request.resourceId.ownerId.toString() ===
                req.user.studentId.toString();

            if (!isAdmin && !isOwner) {
                return res.status(403).json({
                    message: "Only the resource owner or admin can manage this request."
                });
            }

            if (
                newStatus === "Approved" ||
                newStatus === "Rejected"
            ) {

                if (request.status !== "Pending") {
                    return res.status(400).json({
                        message: "Only pending requests can be approved or rejected."
                    });
                }

            }

            if (newStatus === "Approved") {

                return Resource.findOneAndUpdate(
                    {
                        _id: request.resourceId._id,
                        availability: "Available"
                    },
                    {
                        availability: "Reserved"
                    },
                    {
                        new: true
                    }
                )
                    .then((resource) => {

                        if (!resource) {
                            return res.status(400).json({
                                message: "Resource is no longer available."
                            });
                        }

                        return Request.updateMany(
                            {
                                resourceId: request.resourceId._id,
                                _id: { $ne: request._id },
                                status: "Pending"
                            },
                            {
                                status: "Rejected"
                            }
                        );

                    })
                    .then((result) => {

                        if (!result) return;

                        request.status = "Approved";

                        return request.save();

                    })
                    .then((updatedRequest) => {

                        if (!updatedRequest) return;

                        res.json({
                            message: "Request approved successfully!",
                            request: updatedRequest
                        });

                    });

            }

            else if (newStatus === "Rejected") {

                request.status = "Rejected";

                return request.save()
                    .then((updatedRequest) => {

                        res.json({
                            message: "Request rejected successfully!",
                            request: updatedRequest
                        });

                    });

            }

            else if (newStatus === "Completed") {

                if (request.status !== "Approved") {
                    return res.status(400).json({
                        message: "Only approved requests can be completed."
                    });
                }

                return Resource.findByIdAndUpdate(
                    request.resourceId._id,
                    {
                        availability: "Unavailable"
                    },
                    {
                        new: true
                    }
                )
                    .then(() => {

                        request.status = "Completed";

                        return request.save();

                    })
                    .then((updatedRequest) => {

                        res.json({
                            message: "Request completed successfully!",
                            request: updatedRequest
                        });

                    });

            }

        })
        .catch((error) => {
            res.status(400).json({
                message: error.message
            });
        });

});



// 7. DELETE - Delete Request
// Admin can delete any request.
// Student can cancel their own pending request.
router.delete("/:id", identifyUser, (req, res) => {

    Request.findById(req.params.id)
        .then((request) => {

            if (!request) {
                return res.status(404).json({
                    message: "Request not found."
                });
            }

            const isAdmin = req.user.role === "admin";

            const isRequester =
                req.user.role === "student" &&
                request.requesterId &&
                request.requesterId.toString() ===
                req.user.studentId.toString();

            if (!isAdmin && !isRequester) {
                return res.status(403).json({
                    message: "You cannot delete this request."
                });
            }

            if (!isAdmin && request.status !== "Pending") {
                return res.status(400).json({
                    message: "You can only cancel pending requests."
                });
            }

            return Request.findByIdAndDelete(req.params.id);

        })
        .then((request) => {

            if (!request) return;

            res.json({
                message: "Request deleted successfully!"
            });

        })
        .catch((error) => {
            res.status(400).json({
                message: error.message
            });
        });

});


module.exports = router;
