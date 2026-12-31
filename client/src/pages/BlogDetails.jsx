
import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import {
  MapPin,
  ArrowLeft,
  Heart,
  MessageCircle,
  CalendarDays,
  UserRound,
  Share2,
} from "lucide-react";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import BlogComments from "./BlogComments";
import api from "../services/api";

export default function BlogDetails() {
  const { slug } = useParams();

  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [liked, setLiked] = useState(false);
  const [showComments, setShowComments] = useState(false);

  useEffect(() => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: "auto",
    });
  }, [slug]);

  useEffect(() => {
    let isMounted = true;

    const fetchPost = async () => {
      if (!slug) {
        setError("Travel story not found.");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError("");
        setPost(null);
        setLiked(false);

        const { data } = await api.get(
          `/posts/${encodeURIComponent(slug)}`
        );

        const postData = data?.post || data;

        if (!postData || !postData._id) {
          throw new Error("Post not found");
        }

        if (isMounted) {
          setPost(postData);
        }
      } catch (err) {
        console.error(
          "Blog details error:",
          err.response?.data || err.message
        );

        if (isMounted) {
          setError(
            err.response?.status === 404
              ? "Travel story not found."
              : "Unable to load this travel story. Please try again."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchPost();

    return () => {
      isMounted = false;
    };
  }, [slug]);

  const handleLike = () => {
    setLiked((prev) => !prev);
  };

  const handleShare = async () => {
    const url = window.location.href;

    try {
      if (navigator.share) {
        await navigator.share({
          title: post.title,
          url,
        });
      } else {
        await navigator.clipboard.writeText(url);
        alert("Story link copied!");
      }
    } catch (err) {
      if (err.name !== "AbortError") {
        console.error("Share failed:", err);
      }
    }
  };

  return (
    <>
      <Navbar />

      <main className="bg-[#fafbf9] min-h-screen">
        <div className="max-w-5xl mx-auto px-5 md:px-8 pt-8 pb-20">

          {/* Back Navigation */}
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm font-semibold text-gray-500 hover:text-green-700 transition mb-10 group"
          >
            <ArrowLeft
              size={17}
              className="group-hover:-translate-x-1 transition-transform"
            />
            Back to stories
          </Link>

          {/* Loading */}
          {loading && (
            <div className="py-32 text-center">
              <div className="w-9 h-9 border-4 border-green-700 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
              <p className="text-gray-500 text-sm">
                Preparing your travel story...
              </p>
            </div>
          )}

          {/* Error */}
          {!loading && error && (
            <div className="py-28 text-center bg-white rounded-3xl border border-gray-100">
              <h2 className="text-2xl font-bold text-gray-900 mb-3">
                Story unavailable
              </h2>

              <p className="text-gray-500 mb-7">{error}</p>

              <Link
                to="/"
                className="inline-flex items-center gap-2 bg-green-700 text-white px-6 py-3 rounded-full font-semibold hover:bg-green-800 transition"
              >
                <ArrowLeft size={18} />
                Return home
              </Link>
            </div>
          )}

          {/* Blog Content */}
          {!loading && !error && post && (
            <article className="text-left">

              {/* Story Heading */}
              <header className="max-w-4xl mb-10 text-left">

                <span className="inline-flex items-center gap-2 bg-green-50 text-green-800 px-4 py-2 rounded-full text-xs font-bold uppercase tracking-[0.15em] mb-6">
                  <span className="w-1.5 h-1.5 rounded-full bg-green-600" />
                  {post.category || "Travel Journal"}
                </span>

                <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-gray-900 leading-[1.15] tracking-tight mb-7">
                  {post.title}
                </h1>

                {/* Author and Story Details */}
                <div className="flex flex-wrap justify-start items-center gap-x-6 gap-y-3 text-sm text-gray-500">

                  <span className="inline-flex items-center gap-2">
                    <UserRound size={16} className="text-green-700" />
                    {post.author?.name || "Wonderlust Team"}
                  </span>

                  {post.location && (
                    <span className="inline-flex items-center gap-2">
                      <MapPin size={16} className="text-green-700" />
                      {post.location}
                    </span>
                  )}

                  {post.createdAt && (
                    <span className="inline-flex items-center gap-2">
                      <CalendarDays size={16} className="text-green-700" />
                      {new Date(post.createdAt).toLocaleDateString(
                        "en-US",
                        {
                          day: "numeric",
                          month: "long",
                          year: "numeric",
                        }
                      )}
                    </span>
                  )}
                </div>
              </header>

              {/* Featured Image */}
              {post.image && (
                <div className="relative mb-12">
                  <img
                    src={post.image}
                    alt={post.title || "Travel story"}
                    className="w-full h-[280px] sm:h-[400px] md:h-[520px] object-cover rounded-2xl md:rounded-3xl shadow-lg"
                  />

                  <div className="absolute inset-0 rounded-2xl md:rounded-3xl bg-gradient-to-t from-black/10 to-transparent pointer-events-none" />
                </div>
              )}

              {/* Story Body */}
              <div className="max-w-3xl text-left">

                {post.description && (
                  <p className="text-lg md:text-xl text-gray-600 leading-9 font-medium border-l-4 border-green-600 pl-5 mb-10">
                    {post.description}
                  </p>
                )}

                <div className="text-gray-700 text-base md:text-lg leading-8 md:leading-9 whitespace-pre-line break-words text-left">
                  {post.content}
                </div>

                {/* Interaction Bar */}
                <div className="mt-14 pt-7 border-t border-gray-200">

                  <div className="flex flex-wrap items-center justify-between gap-4">

                    <div className="flex items-center gap-3">

                      {/* Like */}
                      <button
                        type="button"
                        onClick={handleLike}
                        aria-pressed={liked}
                        className={`inline-flex items-center gap-2 px-5 py-3 rounded-full border font-semibold text-sm transition-all duration-200 ${
                          liked
                            ? "bg-red-50 border-red-200 text-red-600"
                            : "bg-white border-gray-200 text-gray-600 hover:border-red-200 hover:text-red-600"
                        }`}
                      >
                        <Heart
                          size={19}
                          className={liked ? "fill-current" : ""}
                        />
                        {liked ? "Liked" : "Like"}
                      </button>

                      {/* Comment */}
                      <button
                        type="button"
                        onClick={() => setShowComments(true)}
                        className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-green-700 text-white font-semibold text-sm hover:bg-green-800 hover:shadow-md transition-all duration-200"
                      >
                        <MessageCircle size={19} />
                        Leave a comment
                      </button>
                    </div>

                    {/* Share */}
                    <button
                      type="button"
                      onClick={handleShare}
                      className="inline-flex items-center gap-2 px-5 py-3 rounded-full border border-gray-200 bg-white text-gray-600 font-semibold text-sm hover:bg-gray-50 transition"
                    >
                      <Share2 size={18} />
                      Share story
                    </button>

                  </div>

                  <p className="text-xs text-gray-400 mt-5">
                    Enjoyed this story? Share your thoughts with the travel community.
                  </p>
                </div>
              </div>
            </article>
          )}
        </div>
      </main>

      <Footer />

      {/* Right Side Comments Drawer */}
      {showComments && post && (
        <BlogComments
          post={post}
          onClose={() => setShowComments(false)}
        />
      )}
    </>
  );
}
