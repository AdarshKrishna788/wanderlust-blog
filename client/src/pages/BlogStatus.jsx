
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Clock,
  CheckCircle,
  XCircle,
  ArrowLeft,
  RefreshCw,
  FileText,
} from "lucide-react";

import api from "../services/api";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

export default function BlogStatus() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadPosts = async () => {
    try {
      setLoading(true);
      setError("");

      const { data } = await api.get("/posts/my-posts");

      setPosts(
        Array.isArray(data)
          ? data
          : Array.isArray(data.posts)
            ? data.posts
            : []
      );
    } catch (err) {
      console.error("Blog status error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load your blog status."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPosts();
  }, []);

  const getStatus = (status) => {
    switch (status) {
      case "approved":
        return {
          label: "Approved",
          message: "Your blog is approved and visible to the public.",
          style: "bg-green-50 text-green-700 border-green-200",
          icon: <CheckCircle size={20} />,
        };

      case "rejected":
        return {
          label: "Rejected",
          message: "Your blog was rejected. You can edit it and submit it again.",
          style: "bg-red-50 text-red-700 border-red-200",
          icon: <XCircle size={20} />,
        };

      default:
        return {
          label: "Pending",
          message: "Your blog is waiting for administrator approval.",
          style: "bg-amber-50 text-amber-700 border-amber-200",
          icon: <Clock size={20} />,
        };
    }
  };

  return (
    <>
      <Navbar />

      <main className="min-h-screen bg-stone-50 py-12">
        <div className="max-w-5xl mx-auto px-4">

          <div className="flex flex-wrap justify-between items-center gap-4 mb-8">
            <div>
              <p className="text-green-700 font-semibold uppercase tracking-widest text-sm">
                My Account
              </p>

              <h1 className="text-3xl font-bold text-stone-800 mt-2">
                Blog Status
              </h1>

              <p className="text-stone-500 mt-2">
                Track the approval status of your travel stories.
              </p>
            </div>

            <div className="flex gap-3">
              <Link
                to="/user-dashboard"
                className="flex items-center gap-2 bg-stone-200 hover:bg-stone-300 px-4 py-3 rounded-xl font-semibold text-stone-700"
              >
                <ArrowLeft size={18} />
                Dashboard
              </Link>

              <button
                onClick={loadPosts}
                disabled={loading}
                className="flex items-center gap-2 bg-green-700 hover:bg-green-800 text-white px-4 py-3 rounded-xl font-semibold disabled:opacity-50"
              >
                <RefreshCw
                  size={18}
                  className={loading ? "animate-spin" : ""}
                />
                Refresh
              </button>
            </div>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl mb-6">
              {error}
            </div>
          )}

          {loading ? (
            <div className="bg-white rounded-2xl p-12 text-center">
              <RefreshCw
                size={30}
                className="animate-spin mx-auto text-green-700 mb-3"
              />
              <p className="text-stone-500">
                Loading blog statuses...
              </p>
            </div>
          ) : posts.length === 0 ? (
            <div className="bg-white rounded-2xl border p-12 text-center">
              <FileText
                size={40}
                className="mx-auto text-stone-400 mb-4"
              />

              <h2 className="text-xl font-bold text-stone-800">
                No blogs found
              </h2>

              <p className="text-stone-500 mt-2 mb-6">
                You haven't submitted any travel stories yet.
              </p>

              <Link
                to="/user-dashboard/create"
                className="inline-block bg-green-700 hover:bg-green-800 text-white px-6 py-3 rounded-xl font-semibold"
              >
                Create a Blog
              </Link>
            </div>
          ) : (
            <div className="space-y-5">
              {posts.map((post) => {
                const status = getStatus(post.status);

                return (
                  <article
                    key={post._id}
                    className="bg-white border border-stone-200 rounded-2xl p-5 sm:p-6 shadow-sm"
                  >
                    <div className="flex flex-col sm:flex-row gap-5">

                      {post.image && (
                        <img
                          src={post.image}
                          alt={post.title}
                          className="w-full sm:w-40 h-36 object-cover rounded-xl"
                        />
                      )}

                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap justify-between gap-3">
                          <div>
                            <span className="text-xs font-semibold uppercase tracking-wider text-green-700">
                              {post.category}
                            </span>

                            <h2 className="text-xl font-bold text-stone-800 mt-2">
                              {post.title}
                            </h2>
                          </div>

                          <span
                            className={`inline-flex items-center gap-2 h-fit px-3 py-2 rounded-full border text-sm font-semibold ${status.style}`}
                          >
                            {status.icon}
                            {status.label}
                          </span>
                        </div>

                        <p className="text-stone-500 text-sm mt-3">
                          {status.message}
                        </p>

                        <p className="text-xs text-stone-400 mt-3">
                          Submitted:{" "}
                          {post.createdAt
                            ? new Date(post.createdAt).toLocaleDateString()
                            : "Date unavailable"}
                        </p>

                        {post.status === "rejected" && (
                          <Link
                            to="/user-dashboard"
                            className="inline-block mt-4 text-sm font-semibold text-green-700 hover:text-green-900"
                          >
                            Go to dashboard to edit
                          </Link>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </main>

      <Footer />
    </>
  );
}
