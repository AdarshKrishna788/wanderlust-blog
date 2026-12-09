
const express = require("express");
const router = express.Router();

const {
  getCategories,
  createCategory,
  deleteCategory,
} = require("../controllers/categoryController");

const {
  protect,
  adminOnly,
} = require("../middleware/authMiddleware");

// Get all categories
router.get("/", getCategories);

// Create category (Admin only)
router.post("/", protect, adminOnly, createCategory);

// Test DELETE route
router.delete("/test", (req, res) => {
  return res.status(200).json({
    message: "Category DELETE route is working!",
  });
});

// Delete category and its blogs (Admin only)
router.delete("/:id", protect, adminOnly, deleteCategory);

module.exports = router;
