
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  MapPin,
  ArrowUpRight,
  Heart,
  MessageCircle,
} from "lucide-react";

import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import BlogComments from "../pages/BlogComments";

export default function BlogCard({ post }) {
  const { user } = useAuth();

  const [liked, setLiked] = useState(Boolean(post.isLiked));
  const [likes, setLikes] = useState(
    Number(post.likesCount ?? post.likes ?? 0)
  );
  const [likeLoading, setLikeLoading] = useState(false);

  // Comments drawer state
  const [showComments, setShowComments] = useState(false);

  useEffect(() => {
    setLiked(Boolean(post.isLiked));
    setLikes(Number(post.likesCount ?? post.likes ?? 0));
  }, [post._id, post.isLiked, post.likesCount, post.likes]);

  // Like / Unlike
  const handleLike = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!user) {
      alert("Please log in to like this story.");
      return;
    }

    if (likeLoading) return;

    try {
      setLikeLoading(true);

      const response = liked
        ? await api.delete(`/posts/${post._id}/like`)
        : await api.post(`/posts/${post._id}/like`);

      setLiked(Boolean(response.data.isLiked));
      setLikes(Number(response.data.likesCount ?? 0));
    } catch (err) {
      console.error(
        "Like error:",
        err.response?.data || err.message
      );

      alert(
        err.response?.data?.message ||
          "Unable to update your like. Please try again."
      );
    } finally {
      setLikeLoading(false);
    }
  };

  // Comments count
  const commentsCount =
    post.commentsCount ?? post.comments?.length ?? 0;

  return (
    <>
      <article className="group bg-white rounded-2xl overflow-hidden border border-stone-200 hover:shadow-xl transition duration-300">

        {/* Blog image */}
        <div className="relative overflow-hidden h-60">
          <Link to={`/blog/${post.slug}`}>
            {post.image ? (
              <img
                src={post.image}
                alt={post.title || "Travel story"}
                loading="lazy"
                className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
              />
            ) : (
              <div className="w-full h-full bg-stone-100 flex items-center justify-center text-stone-400">
                No image available
              </div>
            )}
          </Link>

          {/* Like and Comment buttons */}
          <div className="absolute top-4 right-4 flex items-center gap-2">

            {/* Like button */}
            <button
              type="button"
              onClick={handleLike}
              disabled={likeLoading}
              aria-label={liked ? "Unlike story" : "Like story"}
              aria-pressed={liked}
              className={`flex items-center gap-1 bg-white/90 backdrop-blur-sm px-3 py-2 rounded-full shadow transition disabled:opacity-60 ${
                liked
                  ? "text-red-500"
                  : "text-stone-600 hover:text-red-500"
              }`}
            >
              <Heart
                size={18}
                fill={liked ? "currentColor" : "none"}
              />

              <span className="text-sm font-semibold">
                {likes}
              </span>
            </button>

            {/* Comment button */}
            <button
              type="button"
              onClick={() => setShowComments(true)}
              aria-label="View and add comments"
              className="flex items-center gap-1 bg-white/90 backdrop-blur-sm px-3 py-2 rounded-full shadow text-stone-600 hover:text-green-700 transition"
            >
              <MessageCircle size={18} />

              <span className="text-sm font-semibold">
                {commentsCount}
              </span>
            </button>

          </div>
        </div>

        {/* Blog content */}
        <div className="p-6">

          {/* Category */}
          <span className="text-xs uppercase tracking-wider font-semibold text-green-700">
            {post.category}
          </span>

          {/* Title */}
          <h2 className="text-xl font-bold mt-3 mb-3 group-hover:text-green-700 transition">
            <Link to={`/blog/${post.slug}`}>
              {post.title}
            </Link>
          </h2>

          {/* Description */}
          <p className="text-stone-500 text-sm leading-6 line-clamp-3">
            {post.description}
          </p>

          {/* Location and Read More */}
          <div className="flex items-center justify-between gap-3 mt-5 pt-4 border-t border-stone-100">

            <span className="flex items-center gap-1 text-sm text-stone-500 min-w-0">
              <MapPin size={15} className="shrink-0" />

              <span className="truncate">
                {post.location || "Travel"}
              </span>
            </span>

            <Link
              to={`/blog/${post.slug}`}
              className="shrink-0 text-green-700 flex items-center gap-1 text-sm font-semibold hover:text-green-900 transition"
            >
              Read More
              <ArrowUpRight size={16} />
            </Link>

          </div>
        </div>
      </article>

      {/* Slide-out Comments Drawer */}
      {showComments && (
        <BlogComments
          post={post}
          onClose={() => setShowComments(false)}
        />
      )}
    </>
  );
}
