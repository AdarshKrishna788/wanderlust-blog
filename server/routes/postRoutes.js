
const express = require("express");
const router = express.Router();

// Import post controller functions.
const {
  getPosts,
  getPostBySlug,
  getMyPosts,
  createPost,
  updatePost,
  deletePost,
  getPendingPosts,
  getAllPostsForAdmin,
  approvePost,
  rejectPost,
} = require("../controllers/postController");

// Import authentication middleware.
const {
  protect,
  adminOnly,
} = require("../middleware/authMiddleware");


// ========================================
// PUBLIC ROUTES
// ========================================

// Get all approved blogs.
// Supports search and category filtering.
router.get("/", getPosts);


// ========================================
// USER ROUTES
// ========================================

// Get all blogs created by the logged-in user.
router.get("/my-posts", protect, getMyPosts);

// Create a new blog.
router.post("/", protect, createPost);


// ========================================
// ADMIN ROUTES
// ========================================

// Get all pending blogs.
router.get(
  "/admin/pending",
  protect,
  adminOnly,
  getPendingPosts
);

// Get all blogs, including pending and rejected.
router.get(
  "/admin/all",
  protect,
  adminOnly,
  getAllPostsForAdmin
);

// Approve a blog.
router.put(
  "/:id/approve",
  protect,
  adminOnly,
  approvePost
);

// Reject a blog.
router.put(
  "/:id/reject",
  protect,
  adminOnly,
  rejectPost
);


// ========================================
// UPDATE AND DELETE ROUTES
// ========================================

// Update an existing blog.
router.put("/:id", protect, updatePost);

// Delete an existing blog.
router.delete("/:id", protect, deletePost);


// ========================================
// SINGLE BLOG ROUTE
// Keep this route LAST.
// ========================================

// Get one approved blog using its slug.
router.get("/:slug", getPostBySlug);


// Export router.
module.exports = router;
