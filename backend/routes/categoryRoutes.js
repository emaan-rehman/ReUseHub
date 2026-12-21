
const express = require("express");
const router = express.Router();

const Category = require("../models/category");
const Resource = require("../models/Resource");

const verifyAdmin = require("../middleware/authMiddleware");

// 1. GET - Get All Categories (Public)
router.get("/", (req, res) => {

    Category.find()
        .then((categories) => {
            res.json(categories);
        })
        .catch((error) => {
            res.status(500).json({
                message: error.message
            });
        });

});

// 2. POST - Add New Category (Admin Only)
router.post("/", verifyAdmin, (req, res) => {

    const newCategory = new Category({
        categoryName: req.body.categoryName,
        description: req.body.description
    });

    newCategory.save()
        .then((category) => {
            res.status(201).json({
                message: "Category added successfully!",
                category: category
            });
        })
        .catch((error) => {
            res.status(400).json({
                message: error.code === 11000
                    ? "This category already exists"
                    : error.message
            });
        });

});

// 3. PUT - Update Category (Admin Only)
router.put("/:id", verifyAdmin, (req, res) => {

    Category.findByIdAndUpdate(
        req.params.id,
        req.body,
        { new: true, runValidators: true }
    )
        .then((category) => {

            if (!category) {
                return res.status(404).json({
                    message: "Category not found"
                });
            }

            res.json({
                message: "Category updated successfully!",
                category: category
            });

        })
        .catch((error) => {
            res.status(400).json({
                message: error.message
            });
        });

});

// 4. DELETE - Delete Category (Admin Only)
router.delete("/:id", verifyAdmin, (req, res) => {

    Resource.findOne({ categoryId: req.params.id })
        .then((resource) => {

            if (resource) {
                return res.status(400).json({
                    message: "Cannot delete category because resources are using it"
                });
            }

            return Category.findByIdAndDelete(req.params.id);

        })
        .then((category) => {

            if (!category) {
                return res.status(404).json({
                    message: "Category not found"
                });
            }

            res.json({
                message: "Category deleted successfully!"
            });

        })
        .catch((error) => {
            res.status(500).json({
                message: error.message
            });
        });

});

module.exports = router;
