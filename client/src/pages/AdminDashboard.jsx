
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Trash2,
  Plus,
  X,
  Eye,
  CheckCircle,
  XCircle,
  MapPin,
  User,
  Clock,
  AlertTriangle,
  Tag,
} from "lucide-react";

import api from "../services/api";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import CreateBlogForm from "../components/CreateBlogForm";

export default function AdminDashboard() {
  const [posts, setPosts] = useState([]);
  const [categories, setCategories] = useState([]);

  const [showForm, setShowForm] = useState(false);
  const [selectedPost, setSelectedPost] = useState(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [actionId, setActionId] = useState(null);

  // Blog deletion
  const [deleteId, setDeleteId] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Category deletion
  const [categoryDeleteId, setCategoryDeleteId] = useState(null);
  const [deletingCategory, setDeletingCategory] = useState(false);

  // Scroll to top
  useEffect(() => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: "instant",
    });
  }, []);

  // Load all blogs
  const loadPosts = async () => {
    const { data } = await api.get("/posts/admin/all");

    const postList = Array.isArray(data)
      ? data
      : data?.posts || [];

    setPosts(postList);
    return postList;
  };

  // Load all categories
  const loadCategories = async () => {
    const { data } = await api.get("/categories");

    const categoryList = Array.isArray(data)
      ? data
      : data?.categories || [];

    setCategories(categoryList);
    return categoryList;
  };

  // Initial dashboard loading
  useEffect(() => {
    const loadDashboard = async () => {
      try {
        setError("");

        await Promise.all([
          loadPosts(),
          loadCategories(),
        ]);
      } catch (err) {
        console.error("Dashboard loading error:", err);

        setError(
          err.response?.data?.message ||
          err.message ||
          "Could not load dashboard data."
        );
      }
    };

    loadDashboard();
  }, []);

  // Delete blog
  const deletePost = async () => {
    if (!deleteId || deleting) return;

    const id = deleteId;

    setDeleting(true);
    setError("");
    setSuccess("");

    try {
      await api.delete(`/posts/${id}`);

      setPosts((prev) =>
        prev.filter((post) => post._id !== id)
      );

      if (selectedPost?._id === id) {
        setSelectedPost(null);
      }

      setDeleteId(null);
      setSuccess("Blog deleted successfully.");
    } catch (err) {
      console.error("Delete blog error:", err);

      setError(
        err.response?.data?.message ||
        err.message ||
        "Unable to delete blog."
      );
    } finally {
      setDeleting(false);
    }
  };

  // Delete category and its associated blogs
  const deleteCategory = async () => {
    if (!categoryDeleteId || deletingCategory) return;

    const id = categoryDeleteId;

    setDeletingCategory(true);
    setError("");
    setSuccess("");

    try {
      const response = await api.delete(`/categories/${id}`);

      console.log("Category delete response:", response.data);

      // Refresh categories and blogs
      const [updatedPosts] = await Promise.all([
        loadPosts(),
        loadCategories(),
      ]);

      // Close preview if its blog was deleted
      if (
        selectedPost &&
        !updatedPosts.some(
          (post) => post._id === selectedPost._id
        )
      ) {
        setSelectedPost(null);
      }

      setCategoryDeleteId(null);

      const deletedCount =
        response.data?.deletedPostsCount ?? 0;

      setSuccess(
        `Category and ${deletedCount} associated blog(s) deleted successfully.`
      );
    } catch (err) {
      console.error("Category deletion failed:", err);
      console.error("Server response:", err.response?.data);
      console.error("HTTP status:", err.response?.status);

      setError(
        err.response?.data?.message ||
        err.message ||
        "Unable to delete category."
      );
    } finally {
      setDeletingCategory(false);
    }
  };

  // Approve or reject blog
  const handleApproval = async (id, decision) => {
    if (actionId) return;

    const action =
      decision === "approve" ? "approve" : "reject";

    setActionId(id);
    setError("");
    setSuccess("");

    try {
      await api.put(`/posts/${id}/${action}`);

      const updatedStatus =
        decision === "approve" ? "approved" : "rejected";

      setPosts((prev) =>
        prev.map((post) =>
          post._id === id
            ? { ...post, status: updatedStatus }
            : post
        )
      );

      setSelectedPost((prev) =>
        prev?._id === id
          ? { ...prev, status: updatedStatus }
          : prev
      );

      
    } catch (err) {
      console.error("Blog approval error:", err);

      setError(
        err.response?.data?.message ||
        err.message ||
        `Unable to ${action} blog.`
      );
    } finally {
      setActionId(null);
    }
  };

  // Status styling
  const getStatusStyle = (status) => {
    switch (status) {
      case "approved":
        return "bg-green-100 text-green-700";

      case "rejected":
        return "bg-red-100 text-red-700";

      default:
        return "bg-yellow-100 text-yellow-700";
    }
  };

  const selectedCategory = categories.find(
    (category) => category._id === categoryDeleteId
  );

  return (
    <>
      <Navbar />

      <main className="container-custom min-h-[60vh] py-12">

        {/* Dashboard Header */}
        <div className="mb-10 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-widest text-green-700">
              Management
            </p>

            <h1 className="mt-2 text-3xl font-bold">
              Admin Dashboard
            </h1>

            <p className="mt-2 text-stone-500">
              Review, approve and manage user travel stories.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/my-publication"
              className="flex items-center gap-2 rounded-lg bg-blue-700 px-5 py-3 text-white transition hover:bg-blue-800"
            >
              <Eye size={18} />
              My Publications
            </Link>

            <button
              type="button"
              onClick={() => setShowForm((prev) => !prev)}
              className="flex items-center gap-2 rounded-lg bg-green-700 px-5 py-3 text-white transition hover:bg-green-800"
            >
              {showForm ? <X size={18} /> : <Plus size={18} />}
              {showForm ? "Close" : "Create Blog"}
            </button>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-5 flex items-start justify-between gap-3 rounded-lg bg-red-50 p-4 text-red-700">
            <p className="break-words">{error}</p>

            <button
              type="button"
              onClick={() => setError("")}
              aria-label="Dismiss error"
              className="shrink-0"
            >
              <X size={18} />
            </button>
          </div>
        )}

        {/* Success Message */}
        {success && (
          <div className="mb-5 flex items-start justify-between gap-3 rounded-lg bg-green-50 p-4 text-green-700">
            <p>{success}</p>

            <button
              type="button"
              onClick={() => setSuccess("")}
              aria-label="Dismiss success message"
              className="shrink-0"
            >
              <X size={18} />
            </button>
          </div>
        )}

        {/* Create Blog Form */}
        {showForm && (
          <div className="mb-8">
            <CreateBlogForm
              onCreated={async () => {
                setShowForm(false);

                try {
                  await Promise.all([
                    loadPosts(),
                    loadCategories(),
                  ]);

                  setSuccess("Blog created successfully.");
                } catch (err) {
                  setError(
                    err.response?.data?.message ||
                    "Blog created, but dashboard data could not be refreshed."
                  );
                }
              }}
              onClose={() => setShowForm(false)}
            />
          </div>
        )}

        {/* Dashboard Summary */}
        <div className="mb-10 grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border bg-white p-5">
            <p className="text-sm text-stone-500">
              Total Blogs
            </p>

            <h2 className="mt-2 text-3xl font-bold">
              {posts.length}
            </h2>
          </div>

          <div className="rounded-xl border border-yellow-200 bg-yellow-50 p-5">
            <p className="text-sm text-yellow-700">
              Waiting for Approval
            </p>

            <h2 className="mt-2 text-3xl font-bold text-yellow-800">
              {posts.filter(
                (post) => post.status === "pending"
              ).length}
            </h2>
          </div>

          <div className="rounded-xl border border-green-200 bg-green-50 p-5">
            <p className="text-sm text-green-700">
              Published Blogs
            </p>

            <h2 className="mt-2 text-3xl font-bold text-green-800">
              {posts.filter(
                (post) => post.status === "approved"
              ).length}
            </h2>
          </div>
        </div>

        {/* Category Management */}
        <section className="mb-10 rounded-2xl border bg-white p-6">
          <div className="mb-5">
            <div className="flex items-center gap-2">
              <Tag size={21} className="text-green-700" />

              <h2 className="text-xl font-bold text-stone-800">
                Manage Categories
              </h2>
            </div>

            <p className="mt-2 text-sm text-stone-500">
              View and delete existing blog categories.
            </p>
          </div>

          {categories.length === 0 ? (
            <p className="rounded-lg bg-stone-50 p-5 text-center text-sm text-stone-500">
              No categories available.
            </p>
          ) : (
            <div className="flex flex-wrap gap-3">
              {categories.map((category) => (
                <div
                  key={category._id}
                  className="flex items-center gap-3 rounded-lg border bg-stone-50 px-4 py-3"
                >
                  <span className="font-medium text-stone-700">
                    {category.name}
                  </span>

                  <button
                    type="button"
                    onClick={() => {
                      setError("");
                      setSuccess("");
                      setCategoryDeleteId(category._id);
                    }}
                    disabled={deletingCategory}
                    className="text-red-600 transition hover:text-red-800 disabled:cursor-not-allowed disabled:opacity-50"
                    title={`Delete ${category.name}`}
                    aria-label={`Delete ${category.name}`}
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Blog Management */}
        <section>
          <div className="mb-5">
            <h2 className="text-xl font-bold text-stone-800">
              Blog Management
            </h2>

            <p className="mt-1 text-sm text-stone-500">
              Review and manage all submitted travel stories.
            </p>
          </div>

          <div className="overflow-x-auto rounded-2xl border bg-white">
            <table className="w-full min-w-[850px] text-left">
              <thead className="bg-stone-100">
                <tr>
                  <th className="p-4">Title</th>
                  <th className="p-4">Author</th>
                  <th className="p-4">Category</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Review</th>
                  <th className="p-4">Actions</th>
                </tr>
              </thead>

              <tbody>
                {posts.map((post) => (
                  <tr key={post._id} className="border-t">
                    <td className="p-4 font-medium">
                      {post.title}
                    </td>

                    <td className="p-4">
                      {post.author?.name || "Unknown"}
                    </td>

                    <td className="p-4">
                      {post.category}
                    </td>

                    <td className="p-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${getStatusStyle(
                          post.status
                        )}`}
                      >
                        {post.status || "pending"}
                      </span>
                    </td>

                    <td className="p-4">
                      <button
                        type="button"
                        onClick={() => setSelectedPost(post)}
                        className="flex items-center gap-2 text-blue-600 hover:text-blue-800"
                      >
                        <Eye size={18} />
                        View Blog
                      </button>
                    </td>

                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        {post.status === "pending" && (
                          <>
                            <button
                              type="button"
                              onClick={() =>
                                handleApproval(post._id, "approve")
                              }
                              disabled={actionId === post._id}
                              className="text-green-600 hover:text-green-800 disabled:opacity-50"
                              title="Approve blog"
                            >
                              <CheckCircle size={21} />
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                handleApproval(post._id, "reject")
                              }
                              disabled={actionId === post._id}
                              className="text-red-600 hover:text-red-800 disabled:opacity-50"
                              title="Reject blog"
                            >
                              <XCircle size={21} />
                            </button>
                          </>
                        )}

                        <button
                          type="button"
                          onClick={() => setDeleteId(post._id)}
                          className="text-red-600 hover:text-red-800"
                          title="Delete blog"
                        >
                          <Trash2 size={19} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

                {posts.length === 0 && (
                  <tr>
                    <td
                      colSpan="6"
                      className="p-8 text-center text-stone-500"
                    >
                      No blogs found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>

      {/* Blog Preview Modal */}
      {selectedPost && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white">
            <div className="sticky top-0 flex items-center justify-between border-b bg-white p-5">
              <h2 className="text-xl font-bold">
                Review Travel Story
              </h2>

              <button
                type="button"
                onClick={() => setSelectedPost(null)}
                className="text-stone-500 hover:text-red-600"
                aria-label="Close preview"
              >
                <X size={24} />
              </button>
            </div>

            <div className="p-6">
              {selectedPost.image && (
                <img
                  src={selectedPost.image}
                  alt={selectedPost.title}
                  className="mb-6 h-64 w-full rounded-xl object-cover"
                />
              )}

              <div className="mb-4 flex flex-wrap justify-between gap-3">
                <span
                  className={`rounded-full px-3 py-1 text-sm font-semibold capitalize ${getStatusStyle(
                    selectedPost.status
                  )}`}
                >
                  {selectedPost.status || "pending"}
                </span>

                <span className="text-sm text-stone-500">
                  {selectedPost.category}
                </span>
              </div>

              <h2 className="mb-3 text-2xl font-bold">
                {selectedPost.title}
              </h2>

              <p className="mb-4 text-stone-600">
                {selectedPost.description}
              </p>

              <div className="mb-6 flex flex-wrap gap-5 text-sm text-stone-500">
                <span className="flex items-center gap-2">
                  <User size={17} />
                  {selectedPost.author?.name || "Unknown author"}
                </span>

                <span className="flex items-center gap-2">
                  <MapPin size={17} />
                  {selectedPost.location}
                </span>

                <span className="flex items-center gap-2">
                  <Clock size={17} />
                  {selectedPost.createdAt
                    ? new Date(
                        selectedPost.createdAt
                      ).toLocaleDateString()
                    : ""}
                </span>
              </div>

              <hr className="mb-6" />

              <h3 className="mb-3 text-lg font-bold">
                Complete Travel Story
              </h3>

              <div className="break-words whitespace-pre-wrap leading-8 text-stone-700">
                {selectedPost.content}
              </div>

              {selectedPost.status === "pending" && (
                <div className="mt-8 flex flex-wrap gap-3 border-t pt-6">
                  <button
                    type="button"
                    onClick={() =>
                      handleApproval(selectedPost._id, "approve")
                    }
                    disabled={actionId === selectedPost._id}
                    className="flex items-center gap-2 rounded-lg bg-green-700 px-6 py-3 text-white hover:bg-green-800 disabled:opacity-50"
                  >
                    <CheckCircle size={19} />

                    {actionId === selectedPost._id
                      ? "Processing..."
                      : "Approve & Publish"}
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      handleApproval(selectedPost._id, "reject")
                    }
                    disabled={actionId === selectedPost._id}
                    className="flex items-center gap-2 rounded-lg bg-red-600 px-6 py-3 text-white hover:bg-red-700 disabled:opacity-50"
                  >
                    <XCircle size={19} />
                    Reject Blog
                  </button>
                </div>
              )}

              {selectedPost.status === "approved" && (
                <p className="mt-8 rounded-lg bg-green-50 p-4 text-green-700">
                  This blog is approved and published. All users can view it.
                </p>
              )}

              {selectedPost.status === "rejected" && (
                <p className="mt-8 rounded-lg bg-red-50 p-4 text-red-700">
                  This blog has been rejected and is not visible to public users.
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Delete Blog Confirmation Modal */}
      {deleteId && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-7 text-center shadow-2xl">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-red-100">
              <AlertTriangle size={30} className="text-red-600" />
            </div>

            <h2 className="mb-2 text-xl font-bold text-stone-800">
              Delete Blog?
            </h2>

            <p className="mb-7 text-stone-500">
              Are you sure you want to delete this blog? This action cannot be undone.
            </p>

            <div className="flex justify-center gap-3">
              <button
                type="button"
                onClick={() => setDeleteId(null)}
                disabled={deleting}
                className="rounded-lg bg-stone-200 px-6 py-3 font-semibold text-stone-800 hover:bg-stone-300 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={deletePost}
                disabled={deleting}
                className="rounded-lg bg-red-600 px-6 py-3 font-semibold text-white hover:bg-red-700 disabled:opacity-50"
              >
                {deleting ? "Deleting..." : "Yes, Delete"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Category Confirmation Modal */}
      {categoryDeleteId && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-7 text-center shadow-2xl">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-red-100">
              <AlertTriangle size={30} className="text-red-600" />
            </div>

            <h2 className="mb-2 text-xl font-bold text-stone-800">
              Delete Category?
            </h2>

            <p className="mb-7 text-stone-500">
              Are you sure you want to delete{" "}
              <strong>
                {selectedCategory?.name || "this category"}
              </strong>
              ? All blogs belonging to this category will also be permanently deleted. This action cannot be undone.
            </p>

            <div className="flex justify-center gap-3">
              <button
                type="button"
                onClick={() => setCategoryDeleteId(null)}
                disabled={deletingCategory}
                className="rounded-lg bg-stone-200 px-6 py-3 font-semibold text-stone-800 hover:bg-stone-300 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={deleteCategory}
                disabled={deletingCategory}
                className="rounded-lg bg-red-600 px-6 py-3 font-semibold text-white hover:bg-red-700 disabled:opacity-50"
              >
                {deletingCategory
                  ? "Deleting..."
                  : "Yes, Delete"}
              </button>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </>
  );
}
