
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Plus,
  Pencil,
  Trash2,
  Clock,
  CheckCircle,
  XCircle,
  FileText,
  RefreshCw,
  X,
  Eye,
} from "lucide-react";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";

const initialForm = {
  title: "",
  description: "",
  content: "",
  image: "",
  category: "",
  location: "",
};

function UserDashboard() {
  const { user } = useAuth();

  const [posts, setPosts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(initialForm);

  // Fetch user's blogs
  const loadPosts = async () => {
    try {
      setError("");

      const { data } = await api.get("/posts/my-posts");

      const userPosts = Array.isArray(data)
        ? data
        : data?.posts || [];

      setPosts(userPosts);
    } catch (err) {
      console.error("Load posts error:", err);
      setError(
        err.response?.data?.message ||
          "Failed to load your blogs. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  // Fetch available categories
  const loadCategories = async () => {
    try {
      const { data } = await api.get("/categories");

      const categoryList = Array.isArray(data)
        ? data
        : data?.categories || [];

      setCategories(
        categoryList.filter(
          (category) =>
            category &&
            typeof category.name === "string" &&
            category.name.trim() !== ""
        )
      );
    } catch (err) {
      console.error("Load categories error:", err);
    }
  };

  useEffect(() => {
    loadPosts();
    loadCategories();
  }, []);

  // Handle form inputs
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Open create form
  const handleCreate = () => {
    setEditingId(null);
    setForm(initialForm);
    setError("");
    setMessage("");
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Open edit form
  const handleEdit = (post) => {
    setEditingId(post._id);

    setForm({
      title: post.title || "",
      description: post.description || "",
      content: post.content || "",
      image: post.image || "",
      category:
        typeof post.category === "object"
          ? post.category.name
          : post.category || "",
      location: post.location || "",
    });

    setError("");
    setMessage("");
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Create or update blog
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setMessage("");

      if (editingId) {
        await api.put(`/posts/${editingId}`, form);
      } else {
        await api.post("/posts", form);
        
      }

      setForm(initialForm);
      setEditingId(null);
      setShowForm(false);

      await loadPosts();
    } catch (err) {
      console.error("Save blog error:", err);
      setError(
        err.response?.data?.message ||
          "Failed to save your blog. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  // Delete blog
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this blog?"
    );

    if (!confirmed) return;

    try {
      setError("");
      setMessage("");

      await api.delete(`/posts/${id}`);

      setPosts((prev) =>
        prev.filter((post) => post._id !== id)
      );

      setMessage("Blog deleted successfully.");
    } catch (err) {
      console.error("Delete blog error:", err);
      setError(
        err.response?.data?.message ||
          "Failed to delete blog. Please try again."
      );
    }
  };

  // Close form
  const handleCancel = () => {
    setShowForm(false);
    setEditingId(null);
    setForm(initialForm);
  };

  // Blog statistics
  const totalPosts = posts.length;
  const approvedPosts = posts.filter(
    (post) => post.status === "approved"
  ).length;
  const pendingPosts = posts.filter(
    (post) => post.status === "pending"
  ).length;
  const rejectedPosts = posts.filter(
    (post) => post.status === "rejected"
  ).length;

  // Status badge
  const getStatusBadge = (status) => {
    const styles = {
      approved: "bg-green-50 text-green-700",
      rejected: "bg-red-50 text-red-700",
      pending: "bg-amber-50 text-amber-700",
    };

    const icons = {
      approved: <CheckCircle size={14} />,
      rejected: <XCircle size={14} />,
      pending: <Clock size={14} />,
    };

    const label =
      status === "approved"
        ? "Approved"
        : status === "rejected"
        ? "Rejected"
        : "Pending";

    return (
      <span
        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${
          styles[status] || styles.pending
        }`}
      >
        {icons[status] || icons.pending}
        {label}
      </span>
    );
  };

  const statCards = [
    {
      label: "Total Blogs",
      value: totalPosts,
      icon: <FileText size={22} />,
      color: "text-orange-600",
      background: "bg-orange-50",
    },
    {
      label: "Approved",
      value: approvedPosts,
      icon: <CheckCircle size={22} />,
      color: "text-green-600",
      background: "bg-green-50",
    },
    {
      label: "Pending",
      value: pendingPosts,
      icon: <Clock size={22} />,
      color: "text-amber-600",
      background: "bg-amber-50",
    },
    {
      label: "Rejected",
      value: rejectedPosts,
      icon: <XCircle size={22} />,
      color: "text-red-600",
      background: "bg-red-50",
    },
  ];

  return (
    <div className="min-h-screen bg-stone-50">
      <Navbar />

      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">

        {/* Dashboard Heading */}
        <section className="mb-10 flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
          <div>
            <p className="mb-3 text-xs font-bold uppercase tracking-[0.18em] text-green-800">
              User Dashboard
            </p>

            <h1 className="text-3xl font-bold tracking-tight text-stone-900 sm:text-4xl">
              My Blogs
            </h1>

            <p className="mt-3 text-sm leading-6 text-stone-500 sm:text-base">
              Welcome, {user?.name || "User"}! Manage your travel stories here.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              to="/user-dashboard/status"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-stone-200 bg-white px-5 py-3 text-sm font-semibold text-stone-700 shadow-sm transition hover:border-stone-300 hover:bg-stone-100"
            >
              <Clock size={18} />
              Blog Status
            </Link>

            <button
              type="button"
              onClick={handleCreate}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-green-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-orange-700"
            >
              <Plus size={18} />
              Create Blog
            </button>
          </div>
        </section>

        {/* Messages */}
        {message && (
          <div className="mb-6 rounded-xl border border-green-200 bg-green-50 px-5 py-4 text-sm text-green-700">
            {message}
          </div>
        )}

        {error && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Statistics */}
        <section className="mb-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {statCards.map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
            >
              <div className="flex items-center justify-between gap-4">
                <p className="text-sm font-medium text-stone-500">
                  {stat.label}
                </p>

                <div className={`rounded-xl p-3 ${stat.background} ${stat.color}`}>
                  {stat.icon}
                </div>
              </div>

              <h2 className={`mt-5 text-3xl font-bold ${stat.color}`}>
                {stat.value}
              </h2>
            </div>
          ))}
        </section>

        {/* Create / Edit Form */}
        {showForm && (
          <section className="mb-12 rounded-2xl border border-stone-200 bg-white p-6 shadow-sm sm:p-8">
            <div className="mb-8 flex items-center justify-between gap-4 border-b border-stone-100 pb-5">
              <div>
                <h2 className="text-xl font-bold text-stone-900 sm:text-2xl">
                  {editingId ? "Edit Blog" : "Create New Blog"}
                </h2>

                <p className="mt-1 text-sm text-stone-500">
                  Share your travel experience with the community.
                </p>
              </div>

              <button
                type="button"
                onClick={handleCancel}
                className="rounded-xl p-2.5 text-stone-500 transition hover:bg-stone-100 hover:text-stone-900"
                aria-label="Close form"
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="mb-2 block text-sm font-semibold text-stone-700">
                  Blog Title
                </label>

                <input
                  type="text"
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  placeholder="Enter your blog title"
                  required
                  className="w-full rounded-xl border border-stone-300 px-4 py-3.5 text-sm outline-none transition focus:border-orange-500 focus:ring-4 focus:ring-orange-100"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-stone-700">
                  Short Description
                </label>

                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  placeholder="Write a short description"
                  rows={3}
                  required
                  className="w-full resize-y rounded-xl border border-stone-300 px-4 py-3.5 text-sm outline-none transition focus:border-orange-500 focus:ring-4 focus:ring-orange-100"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-stone-700">
                  Blog Content
                </label>

                <textarea
                  name="content"
                  value={form.content}
                  onChange={handleChange}
                  placeholder="Write your full travel story"
                  rows={7}
                  required
                  className="w-full resize-y rounded-xl border border-stone-300 px-4 py-3.5 text-sm leading-7 outline-none transition focus:border-orange-500 focus:ring-4 focus:ring-orange-100"
                />
              </div>

              <div className="grid gap-6 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-stone-700">
                    Image URL
                  </label>

                  <input
                    type="url"
                    name="image"
                    value={form.image}
                    onChange={handleChange}
                    placeholder="https://example.com/image.jpg"
                    className="w-full rounded-xl border border-stone-300 px-4 py-3.5 text-sm outline-none transition focus:border-orange-500 focus:ring-4 focus:ring-orange-100"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-stone-700">
                    Location
                  </label>

                  <input
                    type="text"
                    name="location"
                    value={form.location}
                    onChange={handleChange}
                    placeholder="Enter travel location"
                    className="w-full rounded-xl border border-stone-300 px-4 py-3.5 text-sm outline-none transition focus:border-orange-500 focus:ring-4 focus:ring-orange-100"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-stone-700">
                  Category
                </label>

                <select
                  name="category"
                  value={form.category}
                  onChange={handleChange}
                  required
                  className="w-full rounded-xl border border-stone-300 bg-white px-4 py-3.5 text-sm outline-none transition focus:border-orange-500 focus:ring-4 focus:ring-orange-100"
                >
                  <option value="">Select a category</option>

                  {categories.map((category) => (
                    <option
                      key={category._id || category.name}
                      value={category.name}
                    >
                      {category.name}
                    </option>
                  ))}
                </select>

                {categories.length === 0 && (
                  <p className="mt-2 text-sm text-amber-600">
                    No categories are available. Please try again later.
                  </p>
                )}
              </div>

              <div className="flex flex-wrap gap-3 border-t border-stone-100 pt-6">
                <button
                  type="submit"
                  disabled={saving || categories.length === 0}
                  className="inline-flex items-center justify-center rounded-xl bg-orange-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-orange-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving
                    ? "Saving..."
                    : editingId
                    ? "Update Blog"
                    : "Submit Blog"}
                </button>

                <button
                  type="button"
                  onClick={handleCancel}
                  className="rounded-xl border border-stone-300 px-6 py-3 text-sm font-semibold text-stone-700 transition hover:bg-stone-100"
                >
                  Cancel
                </button>
              </div>
            </form>
          </section>
        )}

        {/* Blog List */}
        <section>
          <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-stone-900">
                Your Travel Stories
              </h2>

              <p className="mt-2 text-sm leading-6 text-stone-500">
                Manage your submitted blogs and check their approval status.
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                setLoading(true);
                loadPosts();
              }}
              className="inline-flex items-center justify-center gap-2 self-start rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-sm font-semibold text-stone-700 shadow-sm transition hover:bg-stone-100 sm:self-auto"
            >
              <RefreshCw size={16} />
              Refresh
            </button>
          </div>

          {loading ? (
            <div className="rounded-2xl border border-stone-200 bg-white py-20 text-center">
              <div className="mx-auto mb-5 h-10 w-10 animate-spin rounded-full border-4 border-orange-100 border-t-orange-600" />
              <p className="text-sm text-stone-500">
                Loading your blogs...
              </p>
            </div>
          ) : posts.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-stone-300 bg-white px-6 py-20 text-center">
              <FileText
                size={44}
                className="mx-auto mb-5 text-stone-300"
              />

              <h3 className="text-xl font-bold text-stone-800">
                No blogs found
              </h3>

              <p className="mt-2 text-sm text-stone-500">
                You have not submitted any travel stories yet.
              </p>

              <button
                type="button"
                onClick={handleCreate}
                className="mt-7 inline-flex items-center gap-2 rounded-xl bg-orange-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-orange-700"
              >
                <Plus size={18} />
                Create Your First Blog
              </button>
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {posts.map((post) => (
                <article
                  key={post._id}
                  className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg"
                >
                  {post.image && (
                    <img
                      src={post.image}
                      alt={post.title}
                      className="h-52 w-full object-cover"
                    />
                  )}

                  <div className="p-6">
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                      {getStatusBadge(post.status)}

                      <span className="text-xs text-stone-400">
                        {post.createdAt
                          ? new Date(post.createdAt).toLocaleDateString()
                          : ""}
                      </span>
                    </div>

                    <h3 className="mb-3 line-clamp-2 text-lg font-bold leading-7 text-stone-900">
                      {post.title}
                    </h3>

                    <p className="mb-5 line-clamp-3 text-sm leading-6 text-stone-600">
                      {post.description}
                    </p>

                    <div className="mb-5 flex min-h-7 flex-wrap gap-2">
                      {post.category && (
                        <span className="rounded-full bg-orange-50 px-3 py-1.5 text-xs font-medium text-orange-700">
                          {typeof post.category === "object"
                            ? post.category.name
                            : post.category}
                        </span>
                      )}

                      {post.location && (
                        <span className="rounded-full bg-stone-100 px-3 py-1.5 text-xs font-medium text-stone-600">
                          {post.location}
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-2 border-t border-stone-100 pt-5">
                      {post.status === "approved" && post.slug && (
                        <Link
                          to={`/blog/${post.slug}`}
                          className="inline-flex items-center gap-2 rounded-lg bg-green-50 px-3.5 py-2.5 text-sm font-semibold text-green-700 transition hover:bg-green-100"
                        >
                          <Eye size={16} />
                          View
                        </Link>
                      )}

                      <button
                        type="button"
                        onClick={() => handleEdit(post)}
                        className="inline-flex items-center gap-2 rounded-lg bg-blue-50 px-3.5 py-2.5 text-sm font-semibold text-blue-700 transition hover:bg-blue-100"
                      >
                        <Pencil size={16} />
                        Edit
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDelete(post._id)}
                        className="inline-flex items-center gap-2 rounded-lg bg-red-50 px-3.5 py-2.5 text-sm font-semibold text-red-700 transition hover:bg-red-100"
                      >
                        <Trash2 size={16} />
                        Delete
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
}

export default UserDashboard;
