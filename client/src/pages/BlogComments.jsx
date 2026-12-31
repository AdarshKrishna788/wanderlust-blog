
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  X,
  MessageCircle,
  Send,
  ArrowUpRight,
  MapPin,
} from "lucide-react";

import api from "../services/api";
import { useAuth } from "../context/AuthContext";

const initials = (name) =>
  (name || "Traveler")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

const formatDate = (value) =>
  value && !Number.isNaN(Date.parse(value))
    ? new Date(value).toLocaleDateString(undefined, {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : null;

function Avatar({ name }) {
  return (
    <span
      aria-hidden="true"
      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-green-50 text-sm font-semibold text-green-800 ring-1 ring-green-700/15"
    >
      {initials(name) || "T"}
    </span>
  );
}

export default function BlogComments({ post, onClose }) {
  const { user } = useAuth();

  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState("");

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Fetch comments
  useEffect(() => {
    let isMounted = true;

    const fetchComments = async () => {
      try {
        setLoading(true);
        setError("");

        const { data } = await api.get(
          `/posts/${post._id}/comments`
        );

        const commentList = Array.isArray(data)
          ? data
          : data?.comments || [];

        if (isMounted) {
          setComments(commentList);
        }
      } catch (err) {
        console.error(
          "Comments loading error:",
          err.response?.data || err.message
        );

        if (isMounted) {
          setError("Unable to load comments. Please try again.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchComments();

    return () => {
      isMounted = false;
    };
  }, [post._id]);

  // Close drawer using Escape key
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === "Escape") {
        onClose();
      }
    };

    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("keydown", handleEscape);
    };
  }, [onClose]);

  // Prevent background scrolling
  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  // Add comment
  const handleSubmit = async (e) => {
    e.preventDefault();

    const text = commentText.trim();

    if (!text) {
      setError("Please write a comment before submitting.");
      return;
    }

    if (text.length > 1000) {
      setError("Your comment cannot exceed 1000 characters.");
      return;
    }

    if (!user) {
      setError("Please log in to add a comment.");
      return;
    }

    if (submitting) return;

    try {
      setSubmitting(true);
      setError("");
      setSuccess("");

      const { data } = await api.post(
        `/posts/${post._id}/comments`,
        { text }
      );

      if (data?.comment) {
        setComments((prev) => [...prev, data.comment]);
      } else {
        const response = await api.get(
          `/posts/${post._id}/comments`
        );

        const updatedComments = Array.isArray(response.data)
          ? response.data
          : response.data?.comments || [];

        setComments(updatedComments);
      }

      setCommentText("");
      setSuccess("Your comment was added successfully.");
    } catch (err) {
      console.error(
        "Add comment error:",
        err.response?.data || err.message
      );

      setError(
        err.response?.data?.message ||
          "Unable to add your comment. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[100] bg-black/40 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="comments-title"
        onClick={(e) => e.stopPropagation()}
        className="absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-white shadow-2xl animate-slide-in"
      >
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between border-b border-stone-200 px-5 py-4">

          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-50 text-green-700">
              <MessageCircle size={20} />
            </div>

            <div>
              <h2
                id="comments-title"
                className="text-lg font-bold text-stone-900"
              >
                Comments
              </h2>

              <p className="text-xs text-stone-500">
                {comments.length} comments
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close comments"
            className="rounded-full p-2 text-stone-500 transition hover:bg-stone-100 hover:text-stone-900"
          >
            <X size={22} />
          </button>
        </div>

        {/* Blog image, title and description */}
        <div className="shrink-0 border-b border-stone-100 bg-stone-50">

          {/* Blog image */}
          {post.image ? (
            <img
              src={post.image}
              alt={post.title || "Travel story"}
              className="h-44 w-full object-cover"
            />
          ) : (
            <div className="flex h-36 w-full items-center justify-center bg-stone-200 text-sm text-stone-500">
              No image available
            </div>
          )}

          {/* Blog details */}
          <div className="px-5 py-4">

            <p className="text-xs font-semibold uppercase tracking-wider text-green-700">
              {post.category || "Travel"}
            </p>

            <h3 className="mt-2 text-lg font-bold leading-snug text-stone-900">
              {post.title}
            </h3>

            {/* Description */}
            {post.description && (
              <p className="mt-2 text-sm leading-6 text-stone-600 line-clamp-4">
                {post.description}
              </p>
            )}

            {/* Location */}
            {post.location && (
              <p className="mt-3 flex items-center gap-1 text-xs text-stone-500">
                <MapPin size={14} />
                {post.location}
              </p>
            )}

            {/* Read full story */}
            <Link
              to={`/blog/${post.slug}`}
              onClick={onClose}
              className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-green-700 hover:text-green-900"
            >
              Read full story
              <ArrowUpRight size={15} />
            </Link>

          </div>
        </div>

        {/* Comments list */}
        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5">

          {loading ? (
            <div className="space-y-5 animate-pulse">
              {[1, 2, 3].map((item) => (
                <div key={item} className="flex gap-3">
                  <div className="h-10 w-10 rounded-full bg-stone-200" />

                  <div className="flex-1 space-y-2">
                    <div className="h-3 w-24 rounded bg-stone-200" />
                    <div className="h-3 w-full rounded bg-stone-200" />
                    <div className="h-3 w-2/3 rounded bg-stone-200" />
                  </div>
                </div>
              ))}
            </div>
          ) : error && comments.length === 0 ? (
            <div className="py-10 text-center">

              <p role="alert" className="text-sm text-red-600">
                {error}
              </p>

              <button
                type="button"
                onClick={() => {
                  setError("");
                  setLoading(true);

                  api
                    .get(`/posts/${post._id}/comments`)
                    .then(({ data }) => {
                      setComments(
                        Array.isArray(data)
                          ? data
                          : data?.comments || []
                      );
                    })
                    .catch(() => {
                      setError("Unable to load comments.");
                    })
                    .finally(() => setLoading(false));
                }}
                className="mt-3 text-sm font-semibold text-green-700 hover:underline"
              >
                Try again
              </button>
            </div>
          ) : comments.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">

              <MessageCircle
                size={38}
                className="text-stone-300"
              />

              <h3 className="mt-4 font-semibold text-stone-800">
                No comments yet
              </h3>

              <p className="mt-1 text-sm text-stone-500">
                Be the first to share your thoughts!
              </p>
            </div>
          ) : (
            <ul className="space-y-5">

              {comments.map((comment) => {
                const name = comment.user?.name || "Traveler";
                const date = formatDate(comment.createdAt);

                return (
                  <li
                    key={comment._id}
                    className="flex gap-3"
                  >
                    <Avatar name={name} />

                    <div className="min-w-0 flex-1">

                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">

                        <p className="text-sm font-semibold text-stone-900">
                          {name}
                        </p>

                        {date && (
                          <time
                            dateTime={comment.createdAt}
                            className="text-xs text-stone-400"
                          >
                            {date}
                          </time>
                        )}

                      </div>

                      <p className="mt-1 whitespace-pre-line break-words text-sm leading-6 text-stone-600">
                        {comment.text}
                      </p>

                    </div>
                  </li>
                );
              })}

            </ul>
          )}
        </div>

        {/* Success and error messages */}
        {success && (
          <p
            role="status"
            className="shrink-0 border-t border-green-100 bg-green-50 px-5 py-2 text-xs text-green-700"
          >
            {success}
          </p>
        )}

        {error && comments.length > 0 && (
          <p
            role="alert"
            className="shrink-0 border-t border-red-100 bg-red-50 px-5 py-2 text-xs text-red-600"
          >
            {error}
          </p>
        )}

        {/* Add comment section */}
        <div className="shrink-0 border-t border-stone-200 bg-white p-4">

          {user ? (
            <form onSubmit={handleSubmit}>

              <label
                htmlFor="drawer-comment"
                className="mb-2 block text-sm font-semibold text-stone-800"
              >
                Add a comment
              </label>

              <textarea
                id="drawer-comment"
                value={commentText}
                onChange={(e) => {
                  setCommentText(e.target.value);
                  setError("");
                  setSuccess("");
                }}
                placeholder="Share your thoughts..."
                rows={3}
                maxLength={1000}
                className="w-full resize-none rounded-xl border border-stone-200 p-3 text-sm text-stone-800 outline-none transition focus:border-green-700 focus:ring-2 focus:ring-green-700/10"
              />

              <div className="mt-2 flex items-center justify-between gap-3">

                <span className="text-xs text-stone-400">
                  {commentText.length}/1000
                </span>

                <button
                  type="submit"
                  disabled={submitting || !commentText.trim()}
                  className="inline-flex items-center gap-2 rounded-lg bg-green-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Send size={15} />

                  {submitting ? "Posting..." : "Post comment"}
                </button>

              </div>
            </form>
          ) : (
            <div className="rounded-xl bg-stone-50 p-4 text-center">

              <p className="text-sm text-stone-600">
                Log in to join the conversation.
              </p>

              <Link
                to="/login"
                onClick={onClose}
                className="mt-3 inline-block rounded-lg bg-green-700 px-5 py-2 text-sm font-semibold text-white hover:bg-green-800"
              >
                Log in
              </Link>

            </div>
          )}

        </div>
      </aside>
    </div>
  );
}
