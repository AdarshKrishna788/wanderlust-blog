import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { MapPin, ArrowLeft } from "lucide-react";
import api from "../services/api";

export default function BlogDetails() {
  const { slug } = useParams();
  const [post, setPost] = useState(null);
  const [error, setError] = useState("");

  // Scroll to top whenever a blog is opened
  useEffect(() => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: "instant",
    });
  }, [slug]);

  useEffect(() => {
    setPost(null);
    setError("");

    api.get(`/posts/${slug}`)
      .then(({ data }) => setPost(data))
      .catch(() => setError("Travel story not found."));
  }, [slug]);

  if (error) {
    return (
      <div className="container-custom py-24 text-center">
        {error}
      </div>
    );
  }

  if (!post) {
    return (
      <div className="container-custom py-24 text-center">
        Loading story...
      </div>
    );
  }

  return (
    <main className="container-custom py-12 max-w-5xl">
      <Link
        to="/Home"
        className="inline-flex gap-2 items-center text-green-700 mb-8"
      >
        <ArrowLeft size={18} />
        Back to stories
      </Link>

      <br />

      <span className="text-green-700 font-semibold">
        {post.category}
      </span>

      <h1 className="text-4xl font-bold mt-3 mb-4">
        {post.title}
      </h1>

      <div className="flex flex-wrap gap-4 text-gray-500 mb-6">
        <span className="flex items-center gap-1">
          <MapPin size={16} />
          {post.location}
        </span>

        <span>
          By {post.author?.name || "Wonderlust Team"}
        </span>

        <span>
          {new Date(post.createdAt).toLocaleDateString()}
        </span>
      </div>

      <img
        src={post.image}
        alt={post.title}
        className="w-full max-h-[500px] object-cover rounded-2xl mb-8"
      />

      <p className="text-lg text-gray-600 leading-8 mb-8">
        {post.description}
      </p>

      <article className="text-gray-700 leading-8 whitespace-pre-line">
        {post.content}
      </article>
    </main>
  );
}