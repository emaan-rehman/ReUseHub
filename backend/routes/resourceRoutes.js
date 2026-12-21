
const express = require("express");
const router = express.Router();

const Resource = require("../models/Resource");
const cloudinary = require("../config/cloudinary");
const multer = require("multer");
const verifyAdmin = require("../middleware/authMiddleware");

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


// 3. POST - Add New Resource (Public: Students and Admin)
router.post("/", upload.single("image"), async (req, res) => {

    try {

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
            ownerName: req.body.ownerName,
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


// 4. PUT - Update Resource (Admin Only)
router.put("/:id", verifyAdmin, upload.single("image"), async (req, res) => {

    try {

        const resource = await Resource.findById(req.params.id);

        if (!resource) {
            return res.status(404).json({
                message: "Resource not found"
            });
        }

        // Upload new image if selected
        if (req.file) {

            const result = await uploadToCloudinary(req.file.buffer);

            const oldImagePublicId = resource.imagePublicId;

            resource.imageUrl = result.secure_url;
            resource.imagePublicId = result.public_id;

            // Delete previous image
            if (oldImagePublicId) {

                cloudinary.uploader.destroy(oldImagePublicId)
                    .catch((error) => {
                        console.log("Old image deletion failed:", error.message);
                    });

            }

        }

        // Update other resource information
        resource.title = req.body.title ?? resource.title;
        resource.categoryId = req.body.categoryId ?? resource.categoryId;
        resource.description = req.body.description ?? resource.description;
        resource.condition = req.body.condition ?? resource.condition;
        resource.sharingType = req.body.sharingType ?? resource.sharingType;
        resource.ownerName = req.body.ownerName ?? resource.ownerName;
        resource.contact = req.body.contact ?? resource.contact;
        resource.availability = req.body.availability ?? resource.availability;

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


// 5. DELETE - Delete Resource (Admin Only)
router.delete("/:id", verifyAdmin, (req, res) => {

    Resource.findByIdAndDelete(req.params.id)
        .then((resource) => {

            if (!resource) {
                return res.status(404).json({
                    message: "Resource not found"
                });
            }

            // Delete image from Cloudinary
            if (resource.imagePublicId) {

                cloudinary.uploader.destroy(resource.imagePublicId)
                    .catch((error) => {
                        console.log("Image deletion failed:", error.message);
                    });

            }

            res.json({
                message: "Resource deleted successfully!"
            });

        })
        .catch((error) => {
            res.status(500).json({ message: error.message });
        });

});


module.exports = router;
