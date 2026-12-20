
const express = require("express");
const router = express.Router();

const Resource = require("../models/Resource");

// 1. GET - Get All Resources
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


// 2. GET - Get Single Resource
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


// 3. POST - Add New Resource
router.post("/", (req, res) => {

    const newResource = new Resource({
        title: req.body.title,
        categoryId: req.body.categoryId,
        description: req.body.description,
        condition: req.body.condition,
        sharingType: req.body.sharingType,
        ownerName: req.body.ownerName,
        contact: req.body.contact
    });

    newResource.save()
        .then((resource) => {
            res.status(201).json({
                message: "Resource added successfully!",
                resource: resource
            });
        })
        .catch((error) => {
            res.status(400).json({ message: error.message });
        });

});


// 4. PUT - Update Resource
router.put("/:id", (req, res) => {

    Resource.findByIdAndUpdate(
        req.params.id,
        req.body,
        { new: true, runValidators: true }
    )
        .then((resource) => {

            if (!resource) {
                return res.status(404).json({
                    message: "Resource not found"
                });
            }

            res.json({
                message: "Resource updated successfully!",
                resource: resource
            });

        })
        .catch((error) => {
            res.status(400).json({ message: error.message });
        });

});


// 5. DELETE - Delete Resource
router.delete("/:id", (req, res) => {

    Resource.findByIdAndDelete(req.params.id)
        .then((resource) => {

            if (!resource) {
                return res.status(404).json({
                    message: "Resource not found"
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
