
const Post = require("../models/Post");

// Create a URL-friendly slug from a blog title.
const makeSlug = (title) => {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
};

// Escape special characters for regular expressions.
const escapeRegex = (value) => {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

// Make sure each blog has a unique slug.
const makeUniqueSlug = async (title, excludeId = null) => {
  const baseSlug = makeSlug(title) || "blog";
  let slug = baseSlug;
  let count = 1;

  while (true) {
    const query = { slug };

    if (excludeId) {
      query._id = { $ne: excludeId };
    }

    const existingPost = await Post.findOne(query);

    if (!existingPost) {
      return slug;
    }

    slug = `${baseSlug}-${count}`;
    count++;
  }
};

// ========================================
// PUBLIC: Get approved blogs.
// Supports search and category filtering.
// ========================================
exports.getPosts = async (req, res) => {
  try {
    const { search, category } = req.query;

    const filter = {
      status: "approved",
    };

    // Filter by category (case-insensitive).
    if (typeof category === "string" && category.trim()) {
      const categoryName = escapeRegex(category.trim());

      filter.category = {
        $regex: `^${categoryName}$`,
        $options: "i",
      };
    }

    // Search by title, description, or location.
    if (typeof search === "string" && search.trim()) {
      const searchText = escapeRegex(search.trim());

      filter.$or = [
        {
          title: {
            $regex: searchText,
            $options: "i",
          },
        },
        {
          description: {
            $regex: searchText,
            $options: "i",
          },
        },
        {
          location: {
            $regex: searchText,
            $options: "i",
          },
        },
      ];
    }

    const posts = await Post.find(filter)
      .populate("author", "name email")
      .sort({ createdAt: -1 });

    return res.status(200).json(posts);
  } catch (error) {
    console.error("Get posts error:", error);

    return res.status(500).json({
      message: "Failed to fetch blogs.",
    });
  }
};

// ========================================
// PUBLIC: Get one approved blog by slug.
// ========================================
exports.getPostBySlug = async (req, res) => {
  try {
    const post = await Post.findOne({
      slug: req.params.slug,
      status: "approved",
    }).populate("author", "name email");

    if (!post) {
      return res.status(404).json({
        message: "Blog not found.",
      });
    }

    return res.status(200).json(post);
  } catch (error) {
    console.error("Get post by slug error:", error);

    return res.status(500).json({
      message: "Failed to fetch blog.",
    });
  }
};

// ========================================
// USER: Get logged-in user's blogs.
// Includes pending, approved, and rejected.
// ========================================
exports.getMyPosts = async (req, res) => {
  try {
    const posts = await Post.find({
      author: req.user._id,
    })
      .populate("author", "name email")
      .sort({ createdAt: -1 });

    return res.status(200).json(posts);
  } catch (error) {
    console.error("Get my posts error:", error);

    return res.status(500).json({
      message: "Failed to fetch your blogs.",
    });
  }
};

// ========================================
// USER: Create a new blog.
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

    if (
      !title?.trim() ||
      !description?.trim() ||
      !content?.trim() ||
      !image?.trim() ||
      !category?.trim() ||
      !location?.trim()
    ) {
      return res.status(400).json({
        message: "Please fill in all required blog fields.",
      });
    }

    const slug = await makeUniqueSlug(title);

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
      post: populatedPost,
    });
  } catch (error) {
    console.error("Create post error:", error);

    return res.status(500).json({
      message: "Failed to create blog.",
    });
  }
};

// ========================================
// USER/ADMIN: Update an existing blog.
// ========================================
exports.updatePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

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

    if (title !== undefined) {
      if (typeof title !== "string" || !title.trim()) {
        return res.status(400).json({
          message: "Title cannot be empty.",
        });
      }

      post.title = title.trim();
      post.slug = await makeUniqueSlug(title, post._id);
    }

    if (description !== undefined) {
      if (typeof description !== "string" || !description.trim()) {
        return res.status(400).json({
          message: "Description cannot be empty.",
        });
      }

      post.description = description.trim();
    }

    if (content !== undefined) {
      if (typeof content !== "string" || !content.trim()) {
        return res.status(400).json({
          message: "Content cannot be empty.",
        });
      }

      post.content = content.trim();
    }

    if (image !== undefined) {
      if (typeof image !== "string" || !image.trim()) {
        return res.status(400).json({
          message: "Image cannot be empty.",
        });
      }

      post.image = image.trim();
    }

    if (category !== undefined) {
      if (typeof category !== "string" || !category.trim()) {
        return res.status(400).json({
          message: "Category cannot be empty.",
        });
      }

      post.category = category.trim();
    }

    if (location !== undefined) {
      if (typeof location !== "string" || !location.trim()) {
        return res.status(400).json({
          message: "Location cannot be empty.",
        });
      }

      post.location = location.trim();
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
      post: updatedPost,
    });
  } catch (error) {
    console.error("Update post error:", error);

    return res.status(500).json({
      message: "Failed to update blog.",
    });
  }
};

// ========================================
// USER/ADMIN: Delete a blog.
// ========================================
exports.deletePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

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
// ADMIN: Get pending blogs.
// ========================================
exports.getPendingPosts = async (req, res) => {
  try {
    const posts = await Post.find({
      status: "pending",
    })
      .populate("author", "name email")
      .sort({ createdAt: -1 });

    return res.status(200).json(posts);
  } catch (error) {
    console.error("Get pending posts error:", error);

    return res.status(500).json({
      message: "Failed to fetch pending blogs.",
    });
  }
};

// ========================================
// ADMIN: Get all blogs.
// ========================================
exports.getAllPostsForAdmin = async (req, res) => {
  try {
    const posts = await Post.find()
      .populate("author", "name email")
      .sort({ createdAt: -1 });

    return res.status(200).json(posts);
  } catch (error) {
    console.error("Get all posts error:", error);

    return res.status(500).json({
      message: "Failed to fetch all blogs.",
    });
  }
};

// ========================================
// ADMIN: Approve a blog.
// ========================================
exports.approvePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({
        message: "Blog not found.",
      });
    }

    post.status = "approved";
    await post.save();

    return res.status(200).json({
      message: "Blog approved successfully.",
      post,
    });
  } catch (error) {
    console.error("Approve post error:", error);

    return res.status(500).json({
      message: "Failed to approve blog.",
    });
  }
};

// ========================================
// ADMIN: Reject a blog.
// ========================================
exports.rejectPost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({
        message: "Blog not found.",
      });
    }

    post.status = "rejected";
    await post.save();

    return res.status(200).json({
      message: "Blog rejected successfully.",
      post,
    });
  } catch (error) {
    console.error("Reject post error:", error);

    return res.status(500).json({
      message: "Failed to reject blog.",
    });
  }
};
