
const express = require("express");
const router = express.Router();

const Request = require("../models/Request");
const Resource = require("../models/Resource");

const verifyAdmin = require("../middleware/authMiddleware");


// 1. GET - Get All Requests (Public)
router.get("/", (req, res) => {

    Request.find()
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


// 2. GET - Get Single Request (Public)
router.get("/:id", (req, res) => {

    Request.findById(req.params.id)
        .populate("resourceId")
        .then((request) => {

            if (!request) {
                return res.status(404).json({
                    message: "Request not found"
                });
            }

            res.json(request);

        })
        .catch((error) => {
            res.status(500).json({
                message: error.message
            });
        });

});


// 3. POST - Submit New Request (Public)
router.post("/", (req, res) => {

    Resource.findById(req.body.resourceId)
        .then((resource) => {

            if (!resource) {
                return res.status(404).json({
                    message: "Resource not found"
                });
            }

            if (resource.availability !== "Available") {
                return res.status(400).json({
                    message: "This resource is not available"
                });
            }

            if (resource.ownerName === req.body.requesterName) {
                return res.status(400).json({
                    message: "You cannot request your own resource"
                });
            }

            if (resource.sharingType !== req.body.requestType) {
                return res.status(400).json({
                    message: "Request type does not match sharing type"
                });
            }

            const newRequest = new Request({
                resourceId: req.body.resourceId,
                requesterName: req.body.requesterName,
                requestType: req.body.requestType,
                message: req.body.message
            });

            newRequest.save()
                .then((request) => {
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

        })
        .catch((error) => {
            res.status(400).json({
                message: error.message
            });
        });

});


// 4. PUT - Update Request Status (Admin Only)
router.put("/:id/status", verifyAdmin, (req, res) => {

    const newStatus = req.body.status;

    if (!["Approved", "Rejected", "Completed"].includes(newStatus)) {
        return res.status(400).json({
            message: "Invalid request status"
        });
    }

    Request.findById(req.params.id)
        .populate("resourceId")
        .then((request) => {

            if (!request) {
                return res.status(404).json({
                    message: "Request not found"
                });
            }

            if (newStatus === "Approved" || newStatus === "Rejected") {

                if (request.status !== "Pending") {
                    return res.status(400).json({
                        message: "Only pending requests can be approved or rejected"
                    });
                }

            }

            if (newStatus === "Approved") {

                if (
                    !request.resourceId ||
                    request.resourceId.availability !== "Available"
                ) {
                    return res.status(400).json({
                        message: "Resource is no longer available"
                    });
                }

                Resource.findByIdAndUpdate(
                    request.resourceId._id,
                    { availability: "Reserved" },
                    { new: true }
                )
                    .then(() => {

                        Request.updateMany(
                            {
                                resourceId: request.resourceId._id,
                                _id: { $ne: request._id },
                                status: "Pending"
                            },
                            { status: "Rejected" }
                        )
                            .then(() => {

                                request.status = "Approved";

                                request.save()
                                    .then((updatedRequest) => {
                                        res.json({
                                            message: "Request approved successfully!",
                                            request: updatedRequest
                                        });
                                    })
                                    .catch((error) => {
                                        res.status(400).json({
                                            message: error.message
                                        });
                                    });

                            })
                            .catch((error) => {
                                res.status(400).json({
                                    message: error.message
                                });
                            });

                    })
                    .catch((error) => {
                        res.status(400).json({
                            message: error.message
                        });
                    });

            }

            else if (newStatus === "Rejected") {

                request.status = "Rejected";

                request.save()
                    .then((updatedRequest) => {
                        res.json({
                            message: "Request rejected successfully!",
                            request: updatedRequest
                        });
                    })
                    .catch((error) => {
                        res.status(400).json({
                            message: error.message
                        });
                    });

            }

            else if (newStatus === "Completed") {

                if (request.status !== "Approved") {
                    return res.status(400).json({
                        message: "Only approved requests can be completed"
                    });
                }

                if (!request.resourceId) {
                    return res.status(404).json({
                        message: "Associated resource not found"
                    });
                }

                Resource.findByIdAndUpdate(
                    request.resourceId._id,
                    { availability: "Unavailable" },
                    { new: true }
                )
                    .then(() => {

                        request.status = "Completed";

                        request.save()
                            .then((updatedRequest) => {
                                res.json({
                                    message: "Request completed successfully!",
                                    request: updatedRequest
                                });
                            })
                            .catch((error) => {
                                res.status(400).json({
                                    message: error.message
                                });
                            });

                    })
                    .catch((error) => {
                        res.status(400).json({
                            message: error.message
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


// 5. DELETE - Delete Request (Admin Only)
router.delete("/:id", verifyAdmin, (req, res) => {

    Request.findByIdAndDelete(req.params.id)
        .then((request) => {

            if (!request) {
                return res.status(404).json({
                    message: "Request not found"
                });
            }

            res.json({
                message: "Request deleted successfully!"
            });

        })
        .catch((error) => {
            res.status(500).json({
                message: error.message
            });
        });

});


module.exports = router;
