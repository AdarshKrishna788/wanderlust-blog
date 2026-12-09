
const mongoose = require("mongoose");
const Category = require("../models/Category");
const Post = require("../models/Post");

// Get all categories
exports.getCategories = async (req, res) => {
  try {
    const categories = await Category.find().sort({
      name: 1,
    });

    return res.status(200).json(categories);
  } catch (error) {
    console.error("Get categories error:", error);

    return res.status(500).json({
      message: "Failed to fetch categories.",
    });
  }
};

// Create category
exports.createCategory = async (req, res) => {
  try {
    const { name } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        message: "Category name is required.",
      });
    }

    const categoryName = name.trim();

    const existingCategory = await Category.findOne({
      name: {
        $regex: `^${categoryName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`,
        $options: "i",
      },
    });

    if (existingCategory) {
      return res.status(400).json({
        message: "This category already exists.",
      });
    }

    const category = await Category.create({
      name: categoryName,
    });

    return res.status(201).json({
      message: "Category created successfully.",
      category,
    });
  } catch (error) {
    console.error("Create category error:", error);

    return res.status(500).json({
      message: "Failed to create category.",
    });
  }
};

// Delete category and all blogs belonging to it
exports.deleteCategory = async (req, res) => {
  try {
    const { id } = req.params;

    // Validate category ID
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid category ID.",
      });
    }

    // Find category
    const category = await Category.findById(id);

    if (!category) {
      return res.status(404).json({
        message: "Category not found.",
      });
    }

    // Match category name, ignoring capitalization and surrounding spaces
    const escapedName = category.name
      .trim()
      .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    console.log("Deleting category:", category.name);

    // Delete all blogs belonging to this category
    const deletedPosts = await Post.deleteMany({
      category: {
        $regex: `^\\s*${escapedName}\\s*$`,
        $options: "i",
      },
    });

    console.log(
      "Deleted blog count:",
      deletedPosts.deletedCount
    );

    // Delete category only after deleting its blogs
    await Category.findByIdAndDelete(id);

    return res.status(200).json({
      message: `Category "${category.name}" and its associated blogs deleted successfully.`,
      deletedCategoryId: id,
      deletedCategoryName: category.name,
      deletedPostsCount: deletedPosts.deletedCount,
    });
  } catch (error) {
    console.error("Delete category error:", error);

    return res.status(500).json({
      message: "Failed to delete category and its blogs.",
      error: error.message,
    });
  }
};
