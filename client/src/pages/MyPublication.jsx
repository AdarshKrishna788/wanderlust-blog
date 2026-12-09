
import { useEffect, useState } from "react";
import {
  Pencil,
  Eye,
  Trash2,
  X,
  AlertTriangle,
} from "lucide-react";

import api from "../services/api";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import CreateBlogForm from "../components/CreateBlogForm";

export default function MyPublication() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [editingPost, setEditingPost] = useState(null);
  const [selectedPost, setSelectedPost] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadPosts = async () => {
    try {
      setError("");
      const { data } = await api.get("/posts/my-posts");

      const allPosts = Array.isArray(data)
        ? data
        : data?.posts || [];

      setPosts(
        allPosts.filter((post) => post.status === "approved")
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load your publications."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPosts();
  }, []);

  const handleEditSuccess = async () => {
    setEditingPost(null);
    await loadPosts();
  };

  const handleDelete = async () => {
    if (!deleteId) return;

    setDeleting(true);

    try {
      await api.delete(`/posts/${deleteId}`);
      setPosts((prev) =>
        prev.filter((post) => post._id !== deleteId)
      );
      setDeleteId(null);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to delete publication."
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <Navbar />

      <main className="container-custom min-h-[60vh] py-12">
        {/* Page Heading */}
        <div className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-widest text-green-700">
            Your Travel Stories
          </p>

          <h1 className="mt-2 text-3xl font-bold text-stone-800">
            My Published Blogs
          </h1>

          <p className="mt-2 text-stone-500">
            Edit and manage the travel stories you have published.
          </p>
        </div>

        {/* Edit Form */}
        {editingPost && (
          <div className="mb-10">
            <CreateBlogForm
              key={editingPost._id}
              post={editingPost}
              onCreated={handleEditSuccess}
              onClose={() => setEditingPost(null)}
            />
          </div>
        )}

        {/* Error */}
        {error && (
          <p className="mb-6 rounded-lg bg-red-50 p-4 text-red-700">
            {error}
          </p>
        )}

        {/* Loading */}
        {loading ? (
          <p className="py-10 text-center text-stone-500">
            Loading your publications...
          </p>
        ) : posts.length > 0 ? (
          <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {posts.map((post) => (
              <article
                key={post._id}
                className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm transition hover:shadow-md"
              >
                {/* Blog Image */}
                {post.image && (
                  <img
                    src={post.image}
                    alt={post.title}
                    className="h-48 w-full object-cover"
                  />
                )}

                {/* Blog Details */}
                <div className="p-5">
                  <div className="mb-4 flex items-center justify-between gap-3">
                    <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">
                      Published
                    </span>

                    <span className="text-xs text-stone-500">
                      {post.category}
                    </span>
                  </div>

                  <h2 className="mb-2 text-lg font-bold text-stone-800">
                    {post.title}
                  </h2>

                  <p className="mb-5 line-clamp-3 text-sm leading-relaxed text-stone-500">
                    {post.description}
                  </p>

                  {/* Actions */}
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingPost(post)}
                      className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-green-700 px-4 py-3 text-sm font-semibold text-white transition hover:bg-green-800"
                    >
                      <Pencil size={17} />
                      Edit
                    </button>

                    <button
                      type="button"
                      onClick={() => setSelectedPost(post)}
                      className="rounded-lg border border-stone-300 p-3 text-stone-600 transition hover:bg-stone-100"
                      title="View publication"
                    >
                      <Eye size={18} />
                    </button>

                    <button
                      type="button"
                      onClick={() => setDeleteId(post._id)}
                      className="rounded-lg border border-red-200 p-3 text-red-600 transition hover:bg-red-50"
                      title="Delete publication"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-stone-200 bg-stone-50 px-6 py-16 text-center">
            <h2 className="text-xl font-semibold text-stone-700">
              No published blogs yet
            </h2>
            <p className="mt-2 text-stone-500">
              Your approved travel stories will appear here.
            </p>
          </div>
        )}
      </main>

      {/* View Blog Modal */}
      {selectedPost && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white">
            <div className="sticky top-0 flex items-center justify-between border-b bg-white p-5">
              <h2 className="text-xl font-bold">
                {selectedPost.title}
              </h2>

              <button
                type="button"
                onClick={() => setSelectedPost(null)}
                aria-label="Close preview"
              >
                <X size={23} />
              </button>
            </div>

            <div className="p-6">
              {selectedPost.image && (
                <img
                  src={selectedPost.image}
                  alt={selectedPost.title}
                  className="mb-5 h-64 w-full rounded-xl object-cover"
                />
              )}

              <p className="mb-3 text-sm text-stone-500">
                {selectedPost.category} · {selectedPost.location}
              </p>

              <p className="mb-5 text-stone-600">
                {selectedPost.description}
              </p>

              <div className="whitespace-pre-wrap leading-8 text-stone-700">
                {selectedPost.content}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {deleteId && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-7 text-center shadow-xl">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-red-100">
              <AlertTriangle size={30} className="text-red-600" />
            </div>

            <h2 className="mb-2 text-xl font-bold text-stone-800">
              Delete Publication?
            </h2>

            <p className="mb-7 text-stone-500">
              Are you sure you want to delete this published blog?
            </p>

            <div className="flex justify-center gap-3">
              <button
                type="button"
                onClick={() => setDeleteId(null)}
                disabled={deleting}
                className="rounded-lg bg-stone-200 px-5 py-3 font-semibold text-stone-700 hover:bg-stone-300"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleDelete}
                disabled={deleting}
                className="rounded-lg bg-red-600 px-5 py-3 font-semibold text-white hover:bg-red-700 disabled:opacity-50"
              >
                {deleting ? "Deleting..." : "Yes, Delete"}
              </button>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </>
  );
}
