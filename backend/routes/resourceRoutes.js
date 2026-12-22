
const express = require("express");
const router = express.Router();

const Resource = require("../models/Resource");
const cloudinary = require("../config/cloudinary");
const multer = require("multer");
const verifyAdmin = require("../middleware/authMiddleware");
const Student = require("../models/Student");
const jwt = require("jsonwebtoken");
// Image upload configuration
const storage = multer.memoryStorage();

const upload = multer({
    storage: storage,
    limits: {
        fileSize: 5 * 1024 * 1024 // 5 MB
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


// 1. GET - Get All Resources (Public)
router.get("/", (req, res) => {

    Resource.find()
        .populate("categoryId")
        .then((resources) => {
            res.json(resources);
        })
        .catch((error) => {
            res.status(500).json({ message: error.message });
        });

});


// 2. GET - Get Single Resource (Public)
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
            res.status(500).json({ message: error.message });
        });

});



 // 3. POST - Add New Resource (Logged-in Students and Admin)
router.post("/", upload.single("image"), async (req, res) => {

    try {

        let student = null;
        let isAdmin = false;

        // Check Student Login
        const studentToken = req.cookies.studentToken;

        if (studentToken) {

            const decoded = jwt.verify(
                studentToken,
                process.env.JWT_SECRET
            );

            if (decoded.role === "student") {
                student = await Student.findById(decoded.studentId);
            }

        }

        // Check Admin Login if no student is logged in
        if (!student) {

            const adminToken = req.cookies.token;

            if (adminToken) {

                const decoded = jwt.verify(
                    adminToken,
                    process.env.JWT_SECRET
                );

                if (decoded.role === "admin") {
                    isAdmin = true;
                }

            }

        }

        if (!student && !isAdmin) {
            return res.status(401).json({
                message: "Please login before adding a resource."
            });
        }

        let imageUrl = "";
        let imagePublicId = "";

        if (req.file) {

            const result = await uploadToCloudinary(req.file.buffer);

            imageUrl = result.secure_url;
            imagePublicId = result.public_id;

        }

        const newResource = new Resource({

            title: req.body.title,
            categoryId: req.body.categoryId,
            description: req.body.description,
            condition: req.body.condition,
            sharingType: req.body.sharingType,

            ownerName: student ? student.name : req.body.ownerName,
            ownerId: student ? student._id : null,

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


 // 4. PUT - Update Resource (Owner Student or Admin)
router.put("/:id", upload.single("image"), async (req, res) => {

    try {

        let student = null;
        let isAdmin = false;

        // Check Student Login
        const studentToken = req.cookies.studentToken;

        if (studentToken) {

            const decoded = jwt.verify(
                studentToken,
                process.env.JWT_SECRET
            );

            if (decoded.role === "student") {
                student = await Student.findById(decoded.studentId);
            }

        }

        // Check Admin Login
        if (!student) {

            const adminToken = req.cookies.token;

            if (adminToken) {

                const decoded = jwt.verify(
                    adminToken,
                    process.env.JWT_SECRET
                );

                if (decoded.role === "admin") {
                    isAdmin = true;
                }

            }

        }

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

            if (oldImagePublicId) {

                cloudinary.uploader.destroy(oldImagePublicId)
                    .catch((error) => {
                        console.log("Old image deletion failed:", error.message);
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




 // 5. DELETE - Delete Resource (Owner Student or Admin)
router.delete("/:id", async (req, res) => {

    try {

        let student = null;
        let isAdmin = false;

        // Check Student Login
        const studentToken = req.cookies.studentToken;

        if (studentToken) {

            const decoded = jwt.verify(
                studentToken,
                process.env.JWT_SECRET
            );

            if (decoded.role === "student") {
                student = await Student.findById(decoded.studentId);
            }

        }

        // Check Admin Login
        if (!student) {

            const adminToken = req.cookies.token;

            if (adminToken) {

                const decoded = jwt.verify(
                    adminToken,
                    process.env.JWT_SECRET
                );

                if (decoded.role === "admin") {
                    isAdmin = true;
                }

            }

        }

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
                message: "You can only delete your own resources."
            });
        }

        // Delete Resource
        await Resource.findByIdAndDelete(req.params.id);

        // Delete Image from Cloudinary
        if (resource.imagePublicId) {

            cloudinary.uploader.destroy(resource.imagePublicId)
                .catch((error) => {
                    console.log("Image deletion failed:", error.message);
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
