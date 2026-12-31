
const express = require("express");
const router = express.Router();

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
  likePost,
  unlikePost,
  getComments,
  addComment,
  deleteComment,
} = require("../controllers/postController");

const {
  protect,
  optionalProtect,
  adminOnly,
} = require("../middleware/authMiddleware");

// ========================================
// PUBLIC ROUTES
// ========================================

// Public access, but reads JWT when available.
// This allows the controller to calculate isLiked.
router.get("/", optionalProtect, getPosts);

// ========================================
// USER ROUTES
// ========================================

router.get("/my-posts", protect, getMyPosts);

router.post("/", protect, createPost);

// ========================================
// ADMIN ROUTES
// ========================================

router.get("/admin/pending", protect, adminOnly, getPendingPosts);

router.get("/admin/all", protect, adminOnly, getAllPostsForAdmin);

// ========================================
// LIKE ROUTES
// ========================================

router.post("/:id/like", protect, likePost);

router.delete("/:id/like", protect, unlikePost);

// ========================================
// COMMENT ROUTES
// ========================================

router.get("/:id/comments", getComments);

router.post("/:id/comments", protect, addComment);

router.delete("/:id/comments/:commentId", protect, deleteComment);

// ========================================
// BLOG MANAGEMENT
// ========================================

router.put("/:id/approve", protect, adminOnly, approvePost);

router.put("/:id/reject", protect, adminOnly, rejectPost);

router.put("/:id", protect, updatePost);

router.delete("/:id", protect, deletePost);

// ========================================
// SINGLE BLOG ROUTE
// KEEP LAST
// ========================================

router.get("/:slug", optionalProtect, getPostBySlug);

module.exports = router;
