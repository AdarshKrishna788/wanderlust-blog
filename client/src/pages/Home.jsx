
import { useAuth } from "../context/AuthContext";
import { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";

import {
  Search,
  Compass,
  Mountain,
  Camera,
  Utensils,
  ChevronLeft,
  ChevronRight,
  Loader2,
  ArrowRight,
  BookOpen,
} from "lucide-react";

import ImageCarousel from "../components/ImageCarousel";
import BlogCard from "../components/BlogCard";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import api from "../services/api";

const categoryIcons = {
  adventure: Mountain,
  nature: Camera,
  food: Utensils,
  travel: Compass,
};

const POSTS_PER_PAGE = 6;
const CATEGORIES_PER_PAGE = 4;

export default function Home() {
  const [posts, setPosts] = useState([]);

  const [categories, setCategories] = useState([
    { name: "All", icon: Compass },
  ]);

  const [categoriesLoaded, setCategoriesLoaded] = useState(false);
  const [categoryError, setCategoryError] = useState("");

  const [search, setSearch] = useState("");

  const [currentPage, setCurrentPage] = useState(0);
  const [categoryPage, setCategoryPage] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const { user } = useAuth();

  // Get selected category from URL
  const urlCategory = searchParams.get("category") || "";

  const selectedCategory = categories.find(
    (item) =>
      item.name.toLowerCase() === urlCategory.trim().toLowerCase()
  );

  const category = selectedCategory?.name || "All";

  // Category pagination
  const categoryStartIndex = categoryPage * CATEGORIES_PER_PAGE;

  const displayedCategories = categories.slice(
    categoryStartIndex,
    categoryStartIndex + CATEGORIES_PER_PAGE
  );

  const totalCategoryPages = Math.ceil(
    categories.length / CATEGORIES_PER_PAGE
  );

  // Fetch categories
  useEffect(() => {
    let isMounted = true;

    const fetchCategories = async () => {
      try {
        const { data } = await api.get("/categories");

        const categoryList = Array.isArray(data)
          ? data
          : data?.categories || [];

        if (!Array.isArray(categoryList)) {
          throw new Error("Invalid categories response");
        }

        const formattedCategories = categoryList
          .filter(
            (item) =>
              typeof item.name === "string" &&
              item.name.trim() !== "" &&
              item.name.trim().toLowerCase() !== "all"
          )
          .map((item) => {
            const name = item.name.trim();

            return {
              name,
              icon: categoryIcons[name.toLowerCase()] || Compass,
            };
          });

        const uniqueCategories = Array.from(
          new Map(
            formattedCategories.map((item) => [
              item.name.toLowerCase(),
              item,
            ])
          ).values()
        );

        if (isMounted) {
          const updatedCategories = [
            { name: "All", icon: Compass },
            ...uniqueCategories,
          ];

          setCategories(updatedCategories);
          setCategoryError("");

          setCategoryPage((prev) =>
            Math.min(
              prev,
              Math.max(
                0,
                Math.ceil(
                  updatedCategories.length / CATEGORIES_PER_PAGE
                ) - 1
              )
            )
          );
        }
      } catch (err) {
        console.error(
          "Category loading error:",
          err.response?.data || err.message
        );

        if (isMounted) {
          setCategoryError("Unable to load categories.");
        }
      } finally {
        if (isMounted) {
          setCategoriesLoaded(true);
        }
      }
    };

    fetchCategories();

    const interval = setInterval(fetchCategories, 10000);

    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, []);

  // Handle category selection and scroll to Travel Stories
  const handleCategoryChange = (name) => {
    const params = new URLSearchParams(searchParams);

    if (name === "All") {
      params.delete("category");
    } else {
      params.set("category", name);
    }

    setSearchParams(params);
    setCurrentPage(0);

    setTimeout(() => {
      document.getElementById("blogs")?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 100);
  };

  // Fetch posts based on search and selected category
  useEffect(() => {
    if (!categoriesLoaded) return;

    let isMounted = true;

    const fetchPosts = async () => {
      try {
        setLoading(true);
        setError("");

        const params = {};

        if (search.trim()) {
          params.search = search.trim();
        }

        if (category !== "All") {
          params.category = category;
        }

        const { data } = await api.get("/posts", { params });

        if (isMounted) {
          const postList = Array.isArray(data)
            ? data
            : data?.posts || [];

          setPosts(postList);
          setCurrentPage(0);
        }
      } catch (err) {
        console.error(
          "Posts loading error:",
          err.response?.data || err.message
        );

        if (isMounted) {
          setError("Unable to load travel stories. Please try again.");
          setPosts([]);
          setCurrentPage(0);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    const timer = setTimeout(fetchPosts, 300);

    return () => {
      isMounted = false;
      clearTimeout(timer);
    };
  }, [search, category, categoriesLoaded, retryCount]);

  // Blog pagination
  const startIndex = currentPage * POSTS_PER_PAGE;

  const displayedPosts = posts.slice(
    startIndex,
    startIndex + POSTS_PER_PAGE
  );

  const totalPages = Math.ceil(posts.length / POSTS_PER_PAGE);

  const hasPreviousPage = currentPage > 0;
  const hasNextPage = currentPage < totalPages - 1;

  // Previous categories
  const handlePreviousCategory = () => {
    setCategoryPage((prev) => Math.max(prev - 1, 0));
  };

  // Next categories
  const handleNextCategory = () => {
    setCategoryPage((prev) =>
      Math.min(prev + 1, totalCategoryPages - 1)
    );
  };

  // Previous blogs
  const handlePreviousPage = () => {
    setCurrentPage((prev) => Math.max(prev - 1, 0));

    document.getElementById("blogs")?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  // Next blogs
  const handleNextPage = () => {
    setCurrentPage((prev) =>
      Math.min(prev + 1, totalPages - 1)
    );

    document.getElementById("blogs")?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  // Share your story
  const handleAddYours = () => {
    if (!user) {
      navigate("/login");
    } else if (user.role === "admin") {
      navigate("/admin", {
        state: { openCreateBlog: true },
      });
    } else {
      navigate("/user-dashboard");
    }

    window.scrollTo({
      top: 0,
      left: 0,
      behavior: "instant",
    });
  };

  return (
    <>
      <Navbar />

      <ImageCarousel />

      {/* Categories */}
      <section
        id="categories"
        className="container-custom py-20 md:py-24 scroll-mt-24"
      >
        <div className="max-w-2xl mx-auto text-center mb-12">
          <span className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-[0.2em] text-green-700">
            <span className="w-7 h-[2px] bg-green-700" />
            Explore the world
            <span className="w-7 h-[2px] bg-green-700" />
          </span>

          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 mt-5">
            Explore by Category
          </h2>

          <p className="text-gray-500 mt-4 leading-relaxed">
            Find inspiration, discover new destinations, and explore
            unforgettable travel experiences.
          </p>
        </div>

        {/* Category Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-3 md:gap-4">
          {displayedCategories.map(({ name, icon: Icon }) => {
            const isActive = category === name;

            return (
              <button
                key={name}
                type="button"
                onClick={() => handleCategoryChange(name)}
                aria-pressed={isActive}
                className={`group inline-flex items-center gap-2.5 rounded-full px-6 py-3.5 text-sm md:text-base font-semibold border transition-all duration-300 ${
                  isActive
                    ? "bg-green-700 text-white border-green-700 shadow-lg shadow-green-700/20"
                    : "bg-white text-gray-700 border-gray-200 hover:border-green-600 hover:text-green-700 hover:bg-green-50 hover:-translate-y-0.5"
                }`}
              >
                <Icon
                  size={18}
                  className={
                    isActive
                      ? "text-white"
                      : "text-green-700 transition-transform group-hover:scale-110"
                  }
                />

                {name}
              </button>
            );
          })}
        </div>

        {/* Category Arrow Navigation */}
        {totalCategoryPages > 1 && (
          <div className="flex items-center justify-center gap-5 mt-7">
            <button
              type="button"
              onClick={handlePreviousCategory}
              disabled={categoryPage === 0}
              aria-label="Previous categories"
              className="w-11 h-11 flex items-center justify-center rounded-full border border-green-700 text-green-700 hover:bg-green-700 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:bg-transparent disabled:hover:text-green-700 transition-all duration-300"
            >
              <ChevronLeft size={22} />
            </button>

            <span className="text-sm font-medium text-gray-500">
              {categoryPage + 1} / {totalCategoryPages}
            </span>

            <button
              type="button"
              onClick={handleNextCategory}
              disabled={categoryPage >= totalCategoryPages - 1}
              aria-label="Next categories"
              className="w-11 h-11 flex items-center justify-center rounded-full border border-green-700 text-green-700 hover:bg-green-700 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:bg-transparent disabled:hover:text-green-700 transition-all duration-300"
            >
              <ChevronRight size={22} />
            </button>
          </div>
        )}

        {categoryError && (
          <p className="text-center text-sm text-red-500 mt-5">
            {categoryError}
          </p>
        )}
      </section>

      {/* Travel Stories */}
      <section
        id="blogs"
        className="container-custom pb-20 md:pb-28 scroll-mt-24"
      >
        {/* Section Heading */}
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-7 mb-10">
          <div>
            <span className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-[0.2em] text-green-700">
              <BookOpen size={16} />
              Our travel journal
            </span>

            <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 mt-4">
              {category === "All"
                ? "Latest Stories"
                : `${category} Stories`}
            </h2>

            <p className="text-gray-500 mt-3 leading-relaxed">
              Discover stories and inspiration for your next adventure.
            </p>
          </div>

          {/* Search */}
          <div className="relative w-full lg:max-w-sm">
            <Search
              size={20}
              className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="text"
              placeholder="Search destinations or stories..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search travel stories"
              className="w-full pl-14 pr-5 py-4 rounded-full bg-white border border-gray-200 text-gray-800 placeholder:text-gray-400 shadow-sm outline-none transition focus:border-green-600 focus:ring-4 focus:ring-green-600/10"
            />
          </div>
        </div>

        {/* Loading */}
        {loading && (
          <div className="flex flex-col items-center justify-center py-20">
            <Loader2
              size={34}
              className="animate-spin text-green-700"
            />

            <p className="text-gray-500 mt-4">
              Discovering travel stories...
            </p>
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="text-center py-20 px-5 rounded-2xl bg-red-50 border border-red-100">
            <p className="text-red-600 font-medium">{error}</p>

            <button
              type="button"
              onClick={() => setRetryCount((prev) => prev + 1)}
              className="mt-4 text-sm font-semibold text-green-700 hover:underline"
            >
              Try again
            </button>
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && posts.length === 0 && (
          <div className="text-center py-20 px-5 rounded-2xl bg-gray-50 border border-gray-100">
            <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-5">
              <Compass size={30} className="text-green-700" />
            </div>

            <h3 className="text-2xl font-bold text-gray-800">
              No stories found
            </h3>

            <p className="text-gray-500 mt-3 max-w-md mx-auto">
              We couldn't find any stories matching your selection.
              Try another category or search term.
            </p>

            {(category !== "All" || search.trim()) && (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  handleCategoryChange("All");
                }}
                className="mt-6 inline-flex items-center gap-2 bg-green-700 text-white px-6 py-3 rounded-full font-semibold hover:bg-green-800 transition"
              >
                Clear Filters
              </button>
            )}
          </div>
        )}

        {/* Blog Cards */}
        {!loading && !error && posts.length > 0 && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7 lg:gap-8">
              {displayedPosts.map((post) => (
                <BlogCard key={post._id} post={post} />
              ))}
            </div>

            {/* Blog Arrow Navigation */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-5 mt-12">
                <button
                  type="button"
                  onClick={handlePreviousPage}
                  disabled={!hasPreviousPage}
                  aria-label="Previous blogs"
                  className="w-12 h-12 flex items-center justify-center rounded-full border border-green-700 text-green-700 hover:bg-green-700 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:bg-transparent disabled:hover:text-green-700 transition-all duration-300"
                >
                  <ChevronLeft size={24} />
                </button>

                <span className="text-sm font-medium text-gray-500">
                  {currentPage + 1} / {totalPages}
                </span>

                <button
                  type="button"
                  onClick={handleNextPage}
                  disabled={!hasNextPage}
                  aria-label="Next blogs"
                  className="w-12 h-12 flex items-center justify-center rounded-full border border-green-700 text-green-700 hover:bg-green-700 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:bg-transparent disabled:hover:text-green-700 transition-all duration-300"
                >
                  <ChevronRight size={24} />
                </button>
              </div>
            )}

            {/* Share Your Story */}
            <div className="flex items-center justify-center mt-14">
              <button
                type="button"
                onClick={handleAddYours}
                className="inline-flex items-center gap-2 bg-green-700 text-white px-8 py-3.5 rounded-full font-semibold shadow-md shadow-green-700/20 hover:bg-green-800 hover:shadow-lg transition-all duration-300"
              >
                Share Your Story
                <ArrowRight size={18} />
              </button>
            </div>
          </>
        )}
      </section>

      <Footer />
    </>
  );
}
