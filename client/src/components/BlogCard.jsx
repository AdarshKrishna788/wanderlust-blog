
import { Link } from "react-router-dom";
import { MapPin, ArrowUpRight } from "lucide-react";

export default function BlogCard({ post }) {
  return (
    <article className="group bg-white rounded-2xl overflow-hidden border border-stone-200 hover:shadow-xl transition duration-300">

      {/* Blog Image */}
      <Link to={`/blog/${post.slug}`}>
        <div className="overflow-hidden h-60">
          <img
            src={post.image}
            alt={post.title}
            className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
          />
        </div>
      </Link>

      {/* Blog Content */}
      <div className="p-6">

        {/* Category */}
        <span className="text-xs uppercase tracking-wider font-semibold text-green-700">
          {post.category}
        </span>

        {/* Blog Title */}
        <h2 className="text-xl font-bold mt-3 mb-3 group-hover:text-green-700 transition">
          <Link to={`/blog/${post.slug}`}>
            {post.title}
          </Link>
        </h2>

        {/* Blog Description */}
        <p className="text-stone-500 text-sm leading-6 line-clamp-3">
          {post.description}
        </p>

        {/* Location and Read More */}
        <div className="flex items-center justify-between mt-5 pt-4 border-t border-stone-100">

          <span className="flex items-center gap-1 text-sm text-stone-500">
            <MapPin size={15} />
            {post.location}
          </span>

          <Link
            to={`/blog/${post.slug}`}
            className="text-green-700 flex items-center gap-1 text-sm font-semibold hover:text-green-900 transition"
          >
            Read More
            <ArrowUpRight size={16} />
          </Link>

        </div>
      </div>
    </article>
  );
}
