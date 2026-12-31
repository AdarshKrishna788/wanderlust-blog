
const mongoose = require("mongoose");
const Post = require("../models/Post");

// ========================================
// HELPERS
// ========================================

const makeSlug = (title) => {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
};

const escapeRegex = (value) => {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

// Creates a unique slug.
const makeUniqueSlug = async (title, excludeId = null) => {
  const baseSlug = makeSlug(title) || "blog";
  let slug = baseSlug;
  let count = 1;

  while (true) {
    const query = { slug };

    if (excludeId) {
      query._id = { $ne: excludeId };
    }

    const existingPost = await Post.findOne(query).select("_id");

    if (!existingPost) {
      return slug;
    }

    slug = `${baseSlug}-${count}`;
    count++;
  }
};

// Formats a post without exposing likedBy user IDs.
const formatPost = (post, userId = null) => {
  const data =
    typeof post.toObject === "function"
      ? post.toObject()
      : { ...post };

  const likedBy = data.likedBy || [];
  const comments = data.comments || [];

  const isLiked = userId
    ? likedBy.some(
        (id) => id.toString() === userId.toString()
      )
    : false;

  delete data.likedBy;

  return {
    ...data,
    likesCount: likedBy.length,
    commentsCount: comments.length,
    isLiked,
  };
};

// ========================================
// PUBLIC: GET APPROVED BLOGS
// Supports search and category filtering.
// ========================================

exports.getPosts = async (req, res) => {
  try {
    const { search, category } = req.query;

    const filter = {
      status: "approved",
    };

    if (
      typeof category === "string" &&
      category.trim() &&
      category.trim().toLowerCase() !== "all"
    ) {
      filter.category = {
        $regex: `^${escapeRegex(category.trim())}$`,
        $options: "i",
      };
    }

    if (typeof search === "string" && search.trim()) {
      const searchText = escapeRegex(search.trim());

      filter.$or = [
        { title: { $regex: searchText, $options: "i" } },
        { description: { $regex: searchText, $options: "i" } },
        { location: { $regex: searchText, $options: "i" } },
      ];
    }

    const posts = await Post.find(filter)
      .populate("author", "name email")
      .sort({ createdAt: -1 })
      .lean();

    const formattedPosts = posts.map((post) =>
      formatPost(post, req.user?._id)
    );

    return res.status(200).json(formattedPosts);
  } catch (error) {
    console.error("Get posts error:", error);

    return res.status(500).json({
      message: "Failed to fetch blogs.",
    });
  }
};

// ========================================
// PUBLIC: GET ONE APPROVED BLOG BY SLUG
// ========================================

exports.getPostBySlug = async (req, res) => {
  try {
    const post = await Post.findOne({
      slug: req.params.slug,
      status: "approved",
    })
      .populate("author", "name email")
      .lean();

    if (!post) {
      return res.status(404).json({
        message: "Blog not found.",
      });
    }

    return res.status(200).json(
      formatPost(post, req.user?._id)
    );
  } catch (error) {
    console.error("Get post by slug error:", error);

    return res.status(500).json({
      message: "Failed to fetch blog.",
    });
  }
};

// ========================================
// USER: GET LOGGED-IN USER'S BLOGS
// ========================================

exports.getMyPosts = async (req, res) => {
  try {
    const posts = await Post.find({
      author: req.user._id,
    })
      .populate("author", "name email")
      .sort({ createdAt: -1 });

    return res.status(200).json(
      posts.map((post) => formatPost(post, req.user._id))
    );
  } catch (error) {
    console.error("Get my posts error:", error);

    return res.status(500).json({
      message: "Failed to fetch your blogs.",
    });
  }
};

// ========================================
// USER: CREATE A NEW BLOG
// ========================================

exports.createPost = async (req, res) => {
  try {
    const {
      title,
      description,
      content,
      image,
      category,
      location,
    } = req.body;

    const fields = {
      title,
      description,
      content,
      image,
      category,
      location,
    };

    for (const [field, value] of Object.entries(fields)) {
      if (typeof value !== "string" || !value.trim()) {
        return res.status(400).json({
          message: `Please provide a valid ${field}.`,
        });
      }
    }

    const slug = await makeUniqueSlug(title.trim());

    const post = await Post.create({
      title: title.trim(),
      description: description.trim(),
      content: content.trim(),
      image: image.trim(),
      category: category.trim(),
      location: location.trim(),
      slug,
      author: req.user._id,
      status: "pending",
    });

    const populatedPost = await Post.findById(post._id)
      .populate("author", "name email");

    return res.status(201).json({
      message: "Blog submitted successfully. Waiting for admin approval.",
      post: formatPost(populatedPost, req.user._id),
    });
  } catch (error) {
    console.error("Create post error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        message: "A blog with this slug already exists. Please try again.",
      });
    }

    return res.status(500).json({
      message: "Failed to create blog.",
    });
  }
};

// ========================================
// USER/ADMIN: UPDATE AN EXISTING BLOG
// ========================================

exports.updatePost = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({
        message: "Invalid blog ID.",
      });
    }

    const post = await Post.findById(id);

    if (!post) {
      return res.status(404).json({
        message: "Blog not found.",
      });
    }

    const isAdmin = req.user.role === "admin";

    const isOwner =
      post.author.toString() === req.user._id.toString();

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        message: "You are not allowed to update this blog.",
      });
    }

    const {
      title,
      description,
      content,
      image,
      category,
      location,
    } = req.body;

    const fields = {
      title,
      description,
      content,
      image,
      category,
      location,
    };

    for (const [field, value] of Object.entries(fields)) {
      if (value === undefined) continue;

      if (typeof value !== "string" || !value.trim()) {
        return res.status(400).json({
          message: `${field} cannot be empty.`,
        });
      }

      post[field] = value.trim();
    }

    if (title !== undefined) {
      post.slug = await makeUniqueSlug(title.trim(), post._id);
    }

    // A user's edited blog must be reviewed again.
    if (!isAdmin) {
      post.status = "pending";
    }

    await post.save();

    const updatedPost = await Post.findById(post._id)
      .populate("author", "name email");

    return res.status(200).json({
      message: "Blog updated successfully.",
      post: formatPost(updatedPost, req.user._id),
    });
  } catch (error) {
    console.error("Update post error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        message: "A blog with this slug already exists.",
      });
    }

    return res.status(500).json({
      message: "Failed to update blog.",
    });
  }
};

// ========================================
// USER/ADMIN: DELETE A BLOG
// ========================================

exports.deletePost = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({
        message: "Invalid blog ID.",
      });
    }

    const post = await Post.findById(id);

    if (!post) {
      return res.status(404).json({
        message: "Blog not found.",
      });
    }

    const isAdmin = req.user.role === "admin";

    const isOwner =
      post.author.toString() === req.user._id.toString();

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        message: "You are not allowed to delete this blog.",
      });
    }

    await post.deleteOne();

    return res.status(200).json({
      message: "Blog deleted successfully.",
    });
  } catch (error) {
    console.error("Delete post error:", error);

    return res.status(500).json({
      message: "Failed to delete blog.",
    });
  }
};

// ========================================
// ADMIN: GET PENDING BLOGS
// ========================================

exports.getPendingPosts = async (req, res) => {
  try {
    const posts = await Post.find({
      status: "pending",
    })
      .populate("author", "name email")
      .sort({ createdAt: -1 });

    return res.status(200).json(
      posts.map((post) => formatPost(post, req.user._id))
    );
  } catch (error) {
    console.error("Get pending posts error:", error);

    return res.status(500).json({
      message: "Failed to fetch pending blogs.",
    });
  }
};

// ========================================
// ADMIN: GET ALL BLOGS
// ========================================

exports.getAllPostsForAdmin = async (req, res) => {
  try {
    const posts = await Post.find()
      .populate("author", "name email")
      .sort({ createdAt: -1 });

    return res.status(200).json(
      posts.map((post) => formatPost(post, req.user._id))
    );
  } catch (error) {
    console.error("Get all posts error:", error);

    return res.status(500).json({
      message: "Failed to fetch all blogs.",
    });
  }
};

// ========================================
// ADMIN: APPROVE A BLOG
// ========================================

exports.approvePost = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({
        message: "Invalid blog ID.",
      });
    }

    const post = await Post.findById(id);

    if (!post) {
      return res.status(404).json({
        message: "Blog not found.",
      });
    }

    post.status = "approved";
    await post.save();

    const updatedPost = await Post.findById(id)
      .populate("author", "name email");

    return res.status(200).json({
      message: "Blog approved successfully.",
      post: formatPost(updatedPost, req.user._id),
    });
  } catch (error) {
    console.error("Approve post error:", error);

    return res.status(500).json({
      message: "Failed to approve blog.",
    });
  }
};

// ========================================
// ADMIN: REJECT A BLOG
// ========================================

exports.rejectPost = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({
        message: "Invalid blog ID.",
      });
    }

    const post = await Post.findById(id);

    if (!post) {
      return res.status(404).json({
        message: "Blog not found.",
      });
    }

    post.status = "rejected";
    await post.save();

    const updatedPost = await Post.findById(id)
      .populate("author", "name email");

    return res.status(200).json({
      message: "Blog rejected successfully.",
      post: formatPost(updatedPost, req.user._id),
    });
  } catch (error) {
    console.error("Reject post error:", error);

    return res.status(500).json({
      message: "Failed to reject blog.",
    });
  }
};

// ========================================
// USER: LIKE A BLOG
// ========================================

exports.likePost = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({
        message: "Invalid blog ID.",
      });
    }

    const post = await Post.findOneAndUpdate(
      {
        _id: id,
        status: "approved",
      },
      {
        $addToSet: {
          likedBy: req.user._id,
        },
      },
      {
        new: true,
        runValidators: true,
      }
    ).select("likedBy");

    if (!post) {
      return res.status(404).json({
        message: "Blog not found.",
      });
    }

    return res.status(200).json({
      message: "Blog liked successfully.",
      likesCount: post.likedBy.length,
      isLiked: true,
    });
  } catch (error) {
    console.error("Like post error:", error);

    return res.status(500).json({
      message: "Failed to like blog.",
    });
  }
};

// ========================================
// USER: UNLIKE A BLOG
// ========================================

exports.unlikePost = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({
        message: "Invalid blog ID.",
      });
    }

    const post = await Post.findOneAndUpdate(
      {
        _id: id,
        status: "approved",
      },
      {
        $pull: {
          likedBy: req.user._id,
        },
      },
      {
        new: true,
      }
    ).select("likedBy");

    if (!post) {
      return res.status(404).json({
        message: "Blog not found.",
      });
    }

    return res.status(200).json({
      message: "Blog unliked successfully.",
      likesCount: post.likedBy.length,
      isLiked: false,
    });
  } catch (error) {
    console.error("Unlike post error:", error);

    return res.status(500).json({
      message: "Failed to unlike blog.",
    });
  }
};

// ========================================
// PUBLIC: GET BLOG COMMENTS
// ========================================

exports.getComments = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({
        message: "Invalid blog ID.",
      });
    }

    const post = await Post.findOne({
      _id: id,
      status: "approved",
    }).populate("comments.user", "name");

    if (!post) {
      return res.status(404).json({
        message: "Blog not found.",
      });
    }

    return res.status(200).json({
      comments: post.comments,
      commentsCount: post.comments.length,
    });
  } catch (error) {
    console.error("Get comments error:", error);

    return res.status(500).json({
      message: "Failed to fetch comments.",
    });
  }
};

// ========================================
// USER: ADD A COMMENT
// ========================================

exports.addComment = async (req, res) => {
  try {
    const { id } = req.params;
    const { text } = req.body;

    if (!isValidId(id)) {
      return res.status(400).json({
        message: "Invalid blog ID.",
      });
    }

    if (typeof text !== "string" || !text.trim()) {
      return res.status(400).json({
        message: "Comment cannot be empty.",
      });
    }

    if (text.trim().length > 1000) {
      return res.status(400).json({
        message: "Comment cannot exceed 1000 characters.",
      });
    }

    const post = await Post.findOne({
      _id: id,
      status: "approved",
    });

    if (!post) {
      return res.status(404).json({
        message: "Blog not found.",
      });
    }

    post.comments.push({
      user: req.user._id,
      text: text.trim(),
    });

    const commentId = post.comments[post.comments.length - 1]._id;

    await post.save();

    await post.populate("comments.user", "name");

    const newComment = post.comments.id(commentId);

    return res.status(201).json({
      message: "Comment added successfully.",
      comment: newComment,
      commentsCount: post.comments.length,
    });
  } catch (error) {
    console.error("Add comment error:", error);

    return res.status(500).json({
      message: "Failed to add comment.",
    });
  }
};

// ========================================
// USER/ADMIN: DELETE A COMMENT
// Owner or admin only.
// ========================================

exports.deleteComment = async (req, res) => {
  try {
    const { id, commentId } = req.params;

    if (!isValidId(id) || !isValidId(commentId)) {
      return res.status(400).json({
        message: "Invalid blog or comment ID.",
      });
    }

    const post = await Post.findById(id);

    if (!post) {
      return res.status(404).json({
        message: "Blog not found.",
      });
    }

    const comment = post.comments.id(commentId);

    if (!comment) {
      return res.status(404).json({
        message: "Comment not found.",
      });
    }

    const isOwner =
      comment.user &&
      comment.user.toString() === req.user._id.toString();

    const isAdmin = req.user.role === "admin";

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        message: "You are not allowed to delete this comment.",
      });
    }

    comment.deleteOne();

    await post.save();

    return res.status(200).json({
      message: "Comment deleted successfully.",
      commentsCount: post.comments.length,
    });
  } catch (error) {
    console.error("Delete comment error:", error);

    return res.status(500).json({
      message: "Failed to delete comment.",
    });
  }
};
