
const express = require("express");
const router = express.Router();

const Resource = require("../models/Resource");
const cloudinary = require("../config/cloudinary");
const multer = require("multer");
const Student = require("../models/Student");
const jwt = require("jsonwebtoken");

// Image upload configuration
const storage = multer.memoryStorage();

const upload = multer({
    storage: storage,
    limits: {
        fileSize: 5 * 1024 * 1024
    },
    fileFilter: (req, file, cb) => {

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp"
        ];

        if (allowedTypes.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error("Only JPG, PNG and WEBP images are allowed."));
        }
    }
});


// Upload image to Cloudinary
const uploadToCloudinary = (fileBuffer) => {

    return new Promise((resolve, reject) => {

        const stream = cloudinary.uploader.upload_stream(
            {
                folder: "reusehub/resources"
            },
            (error, result) => {

                if (error) {
                    reject(error);
                } else {
                    resolve(result);
                }

            }
        );

        stream.end(fileBuffer);

    });

};


// Authentication Helper
const identifyUser = async (req, preferredRole = null) => {

    let student = null;
    let isAdmin = false;

    // Student authentication
    if (preferredRole === "student") {

        const studentToken = req.cookies.studentToken;

        if (studentToken) {
            try {
                const decoded = jwt.verify(
                    studentToken,
                    process.env.JWT_SECRET
                );

                if (decoded.role === "student") {
                    student = await Student.findById(decoded.studentId);
                }

            } catch (error) {
                // Invalid student token
            }
        }

        return { student, isAdmin: false };
    }


    // Admin authentication
    if (preferredRole === "admin") {

        const adminToken = req.cookies.token;

        if (adminToken) {
            try {
                const decoded = jwt.verify(
                    adminToken,
                    process.env.JWT_SECRET
                );

                if (decoded.role === "admin") {
                    isAdmin = true;
                }

            } catch (error) {
                // Invalid admin token
            }
        }

        return { student: null, isAdmin };
    }


    // Default authentication for PUT and DELETE
    const adminToken = req.cookies.token;

    if (adminToken) {
        try {
            const decoded = jwt.verify(
                adminToken,
                process.env.JWT_SECRET
            );

            if (decoded.role === "admin") {
                isAdmin = true;
            }

        } catch (error) {
            // Continue checking student login
        }
    }


    if (!isAdmin) {

        const studentToken = req.cookies.studentToken;

        if (studentToken) {
            try {
                const decoded = jwt.verify(
                    studentToken,
                    process.env.JWT_SECRET
                );

                if (decoded.role === "student") {
                    student = await Student.findById(decoded.studentId);
                }

            } catch (error) {
                // Invalid student token
            }
        }
    }

    return { student, isAdmin };

};


// 1. GET - Get All Resources (Public)
router.get("/", (req, res) => {

    Resource.find()
        .populate("categoryId")
        .then((resources) => {
            res.json(resources);
        })
        .catch((error) => {
            res.status(500).json({
                message: error.message
            });
        });

});


// 2. GET - Get Registered Students (Admin Only)
router.get("/students", async (req, res) => {

    try {

        const { isAdmin } = await identifyUser(req, "admin");

        if (!isAdmin) {
            return res.status(401).json({
                message: "Admin login required."
            });
        }

        const students = await Student.find()
            .select("_id name email")
            .sort({ name: 1 });

        res.json(students);

    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }

});


// 3. GET - Get Single Resource (Public)
router.get("/:id", (req, res) => {

    Resource.findById(req.params.id)
        .populate("categoryId")
        .then((resource) => {

            if (!resource) {
                return res.status(404).json({
                    message: "Resource not found"
                });
            }

            res.json(resource);

        })
        .catch((error) => {
            res.status(500).json({
                message: error.message
            });
        });

});


// 4. POST - Add New Resource (Student or Admin)
router.post("/", upload.single("image"), async (req, res) => {

    try {

        const preferredRole = req.headers["x-auth-role"];

        // Only accept explicitly supported roles
        if (
            preferredRole !== "student" &&
            preferredRole !== "admin"
        ) {
            return res.status(400).json({
                message: "Authentication role is required."
            });
        }

        const { student, isAdmin } = await identifyUser(
            req,
            preferredRole
        );

        // Check Authentication
        if (!student && !isAdmin) {
            return res.status(401).json({
                message: "Please login before adding a resource."
            });
        }


        // Assign Resource Ownership
        let ownerName;
        let ownerId;

        if (student) {

            // Student owns their own resource
            ownerName = student.name;
            ownerId = student._id;

        } else {

            // Admin must select a registered student
            if (!req.body.ownerId) {
                return res.status(400).json({
                    message: "Please select an owner student."
                });
            }

            const selectedStudent = await Student.findById(
                req.body.ownerId
            );

            if (!selectedStudent) {
                return res.status(404).json({
                    message: "Selected owner student not found."
                });
            }

            ownerName = selectedStudent.name;
            ownerId = selectedStudent._id;

        }


        let imageUrl = "";
        let imagePublicId = "";


        // Upload Image
        if (req.file) {

            const result = await uploadToCloudinary(req.file.buffer);

            imageUrl = result.secure_url;
            imagePublicId = result.public_id;

        }


        // Create Resource
        const newResource = new Resource({

            title: req.body.title,
            categoryId: req.body.categoryId,
            description: req.body.description,
            condition: req.body.condition,
            sharingType: req.body.sharingType,

            // Save actual student ownership
            ownerName: ownerName,
            ownerId: ownerId,

            contact: req.body.contact,

            imageUrl: imageUrl,
            imagePublicId: imagePublicId

        });


        const resource = await newResource.save();

        res.status(201).json({
            message: "Resource added successfully!",
            resource: resource
        });

    } catch (error) {

        res.status(400).json({
            message: error.message
        });

    }

});


// 5. PUT - Update Resource (Owner Student or Admin)
router.put("/:id", upload.single("image"), async (req, res) => {

    try {

        const { student, isAdmin } = await identifyUser(req);

        // Check Authentication
        if (!student && !isAdmin) {
            return res.status(401).json({
                message: "Please login first."
            });
        }

        const resource = await Resource.findById(req.params.id);

        if (!resource) {
            return res.status(404).json({
                message: "Resource not found."
            });
        }


        // Check Resource Ownership
        if (
            student &&
            resource.ownerId?.toString() !== student._id.toString()
        ) {
            return res.status(403).json({
                message: "You can only edit your own resources."
            });
        }


        // Upload New Image
        if (req.file) {

            const result = await uploadToCloudinary(req.file.buffer);

            const oldImagePublicId = resource.imagePublicId;

            resource.imageUrl = result.secure_url;
            resource.imagePublicId = result.public_id;

            // Delete Old Image
            if (oldImagePublicId) {

                cloudinary.uploader.destroy(oldImagePublicId)
                    .catch((error) => {
                        console.log(
                            "Old image deletion failed:",
                            error.message
                        );
                    });

            }

        }


        // Update Resource Information
        resource.title = req.body.title ?? resource.title;
        resource.categoryId = req.body.categoryId ?? resource.categoryId;
        resource.description = req.body.description ?? resource.description;
        resource.condition = req.body.condition ?? resource.condition;
        resource.sharingType = req.body.sharingType ?? resource.sharingType;
        resource.contact = req.body.contact ?? resource.contact;


        // Only Admin Can Change These Fields
        if (isAdmin) {

            resource.ownerName = req.body.ownerName ?? resource.ownerName;
            resource.availability = req.body.availability ?? resource.availability;

        }


        await resource.save();

        res.json({
            message: "Resource updated successfully!",
            resource: resource
        });

    } catch (error) {

        res.status(400).json({
            message: error.message
        });

    }

});


// 6. DELETE - Delete Resource (Owner Student or Admin)
router.delete("/:id", async (req, res) => {

    try {

        const { student, isAdmin } = await identifyUser(req);

        // Check Authentication
        if (!student && !isAdmin) {
            return res.status(401).json({
                message: "Please login first."
            });
        }

        const resource = await Resource.findById(req.params.id);

        if (!resource) {
            return res.status(404).json({
                message: "Resource not found."
            });
        }


        // Check Student Ownership
        if (
            student &&
            resource.ownerId?.toString() !== student._id.toString()
        ) {
            return res.status(403).json({
                message: "You can only delete your own resources."
            });
        }


        // Delete Resource
        await Resource.findByIdAndDelete(req.params.id);


        // Delete Image from Cloudinary
        if (resource.imagePublicId) {

            cloudinary.uploader.destroy(resource.imagePublicId)
                .catch((error) => {
                    console.log(
                        "Image deletion failed:",
                        error.message
                    );
                });

        }


        res.json({
            message: "Resource deleted successfully!"
        });

    } catch (error) {

        res.status(400).json({
            message: error.message
        });

    }

});


module.exports = router;
