
import { useEffect, useRef, useState } from "react";
import {
  ChevronDown,
  MapPin,
  Image,
  FileText,
  Tag,
  BookOpen,
  Plus,
  Check,
  Loader2,
  Pencil,
} from "lucide-react";

import api from "../services/api";
import { useAuth } from "../context/AuthContext";

const initialForm = {
  title: "",
  location: "",
  image: "",
  description: "",
  category: "",
  content: "",
};

export default function CreateBlogForm({
  post,
  onCreated,
  onClose,
}) {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";
  const isEditing = Boolean(post?._id);

  const [form, setForm] = useState(initialForm);
  const [categories, setCategories] = useState([]);

  const [categoryOpen, setCategoryOpen] = useState(false);
  const [categorySearch, setCategorySearch] = useState("");
  const [newCategoryName, setNewCategoryName] = useState("");

  const [loading, setLoading] = useState(false);
  const [categoryLoading, setCategoryLoading] = useState(false);

  const [error, setError] = useState("");
  const [categoryError, setCategoryError] = useState("");
  const [categorySuccess, setCategorySuccess] = useState("");

  const categoryRef = useRef(null);

  // Fetch categories from MongoDB
  const fetchCategories = async () => {
    try {
      const { data } = await api.get("/categories");

      const categoryList = Array.isArray(data)
        ? data
        : data?.categories || [];

      const validCategories = categoryList
        .filter(
          (category) => category?._id && category?.name
        )
        .sort((a, b) => a.name.localeCompare(b.name));

      setCategories(validCategories);
      setCategoryError("");
    } catch (err) {
      console.error("Category loading error:", err);

      setCategoryError(
        err.response?.data?.message ||
          "Unable to load categories."
      );
    }
  };

  // Load categories
  useEffect(() => {
    fetchCategories();
  }, []);

  // Populate form when editing an existing blog
  useEffect(() => {
    if (post) {
      setForm({
        title: post.title || "",
        location: post.location || "",
        image: post.image || "",
        description: post.description || "",
        category: post.category || "",
        content: post.content || "",
      });
    } else {
      setForm(initialForm);
    }

    setError("");
    setCategorySearch("");
    setCategoryOpen(false);
  }, [post]);

  // Close dropdown when clicking outside or pressing Escape
  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (
        categoryRef.current &&
        !categoryRef.current.contains(event.target)
      ) {
        setCategoryOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setCategoryOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  // Handle normal form inputs
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Filter saved categories
  const filteredCategories = categories.filter((category) =>
    category.name
      .toLowerCase()
      .includes(categorySearch.trim().toLowerCase())
  );

  // Select an existing category
  const handleCategorySelect = (categoryName) => {
    setForm((prev) => ({
      ...prev,
      category: categoryName,
    }));

    setCategorySearch("");
    setCategoryOpen(false);
    setCategoryError("");
  };

  // Admin-only: Add new category
  const handleAddCategory = async () => {
    if (!isAdmin || categoryLoading) return;

    const name = newCategoryName.trim();

    if (!name) {
      setCategoryError("Please enter a category name.");
      return;
    }

    const alreadyExists = categories.some(
      (category) =>
        category.name.toLowerCase() === name.toLowerCase()
    );

    if (alreadyExists) {
      setCategoryError("This category already exists.");
      return;
    }

    setCategoryLoading(true);
    setCategoryError("");
    setCategorySuccess("");

    try {
      const { data } = await api.post("/categories", {
        name,
      });

      const savedCategory = data.category;

      if (savedCategory?._id && savedCategory?.name) {
        setCategories((prev) => {
          const exists = prev.some(
            (category) =>
              category._id === savedCategory._id ||
              category.name.toLowerCase() ===
                savedCategory.name.toLowerCase()
          );

          if (exists) return prev;

          return [...prev, savedCategory].sort((a, b) =>
            a.name.localeCompare(b.name)
          );
        });

        // Automatically select the new category
        setForm((prev) => ({
          ...prev,
          category: savedCategory.name,
        }));
      } else {
        await fetchCategories();
      }

      setNewCategoryName("");
      setCategorySearch("");
      setCategoryOpen(false);

      setCategorySuccess(
        data.message || "Category added successfully!"
      );
    } catch (err) {
      console.error("Add category error:", err);

      setCategoryError(
        err.response?.data?.message ||
          "Unable to add category. Please try again."
      );
    } finally {
      setCategoryLoading(false);
    }
  };

  // Create or update blog
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");

    const selectedCategory = categories.find(
      (category) =>
        category.name.toLowerCase() ===
        form.category.trim().toLowerCase()
    );

    if (!selectedCategory) {
      setError("Please select an existing category.");
      return;
    }

    setLoading(true);

    try {
      const blogData = {
        ...form,
        category: selectedCategory.name,
      };

      if (isEditing) {
        // Update existing blog
        await api.put(`/posts/${post._id}`, blogData);
      } else {
        // Create new blog
        await api.post("/posts", blogData);
      }

      setForm(initialForm);
      setCategorySearch("");
      setCategoryOpen(false);

      if (onCreated) {
        await onCreated();
      }

      if (onClose) {
        onClose();
      }
    } catch (err) {
      console.error("Save blog error:", err);

      setError(
        err.response?.data?.message ||
          "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-3 text-sm text-stone-800 placeholder:text-stone-400 outline-none transition-all duration-200 hover:border-stone-300 focus:border-green-600 focus:bg-white focus:ring-4 focus:ring-green-600/10";

  return (
    <form
      onSubmit={handleSubmit}
      className="w-full rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:p-8 space-y-7"
    >
      {/* Header */}
      <div className="border-b border-stone-100 pb-5">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-green-50 text-green-700">
            {isEditing ? (
              <Pencil size={23} />
            ) : (
              <BookOpen size={23} />
            )}
          </div>

          <div>
            <h2 className="text-xl font-bold tracking-tight text-stone-800 sm:text-2xl">
              {isEditing
                ? "Edit Published Blog"
                : "Create New Blog"}
            </h2>

            <p className="mt-1 text-sm text-stone-500">
              {isEditing
                ? "Update your published travel story."
                : "Share a new travel story with your readers."}
            </p>
          </div>
        </div>
      </div>

      {/* General Error */}
      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      {/* Basic Information */}
      <section className="space-y-4">
        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-stone-700">
            Blog Information
          </h3>

          <p className="mt-1 text-sm text-stone-500">
            Enter the main details of your travel story.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {/* Blog Title */}
          <div className="space-y-2">
            <label className="text-sm font-semibold text-stone-700">
              Blog Title *
            </label>

            <input
              name="title"
              value={form.title}
              onChange={handleChange}
              placeholder="Enter an engaging blog title"
              required
              className={inputClass}
            />
          </div>

          {/* Location */}
          <div className="space-y-2">
            <label className="flex items-center gap-2 text-sm font-semibold text-stone-700">
              <MapPin size={15} className="text-green-700" />
              Location *
            </label>

            <input
              name="location"
              value={form.location}
              onChange={handleChange}
              placeholder="e.g. Munnar, Kerala"
              required
              className={inputClass}
            />
          </div>

          {/* Cover Image */}
          <div className="space-y-2">
            <label className="flex items-center gap-2 text-sm font-semibold text-stone-700">
              <Image size={15} className="text-green-700" />
              Cover Image URL *
            </label>

            <input
              type="url"
              name="image"
              value={form.image}
              onChange={handleChange}
              placeholder="https://example.com/image.jpg"
              required
              className={inputClass}
            />
          </div>

          {/* Description */}
          <div className="space-y-2">
            <label className="flex items-center gap-2 text-sm font-semibold text-stone-700">
              <FileText size={15} className="text-green-700" />
              Short Description *
            </label>

            <input
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="Write a short introduction"
              required
              className={inputClass}
            />
          </div>
        </div>
      </section>

      {/* Category Selection and Management */}
      <section className="space-y-4">
        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-stone-700">
            Blog Category
          </h3>

          <p className="mt-1 text-sm text-stone-500">
            Choose a category from the saved categories.
          </p>
        </div>

        {/* Category Dropdown */}
        <div className="relative" ref={categoryRef}>
          <button
            type="button"
            onClick={() => setCategoryOpen((prev) => !prev)}
            className="flex w-full items-center justify-between rounded-xl border-2 border-green-600 bg-white px-4 py-3 text-left transition hover:bg-green-50/30"
            aria-expanded={categoryOpen}
          >
            <span className="flex items-center gap-3">
              <Tag size={18} className="text-green-700" />

              <span
                className={
                  form.category
                    ? "text-sm font-medium text-stone-800"
                    : "text-sm text-stone-400"
                }
              >
                {form.category || "Select a category"}
              </span>
            </span>

            <ChevronDown
              size={20}
              className={`text-stone-500 transition-transform ${
                categoryOpen ? "rotate-180" : ""
              }`}
            />
          </button>

          {categoryOpen && (
            <div className="absolute left-0 top-full z-50 mt-2 max-h-80 w-full overflow-y-auto rounded-xl border border-stone-200 bg-white p-3 shadow-xl">
              <p className="px-2 py-2 text-xs font-semibold uppercase tracking-wider text-stone-400">
                Available Categories
              </p>

              <input
                type="text"
                value={categorySearch}
                onChange={(e) =>
                  setCategorySearch(e.target.value)
                }
                placeholder="Search categories..."
                className="mb-2 w-full rounded-lg border border-stone-200 px-3 py-2 text-sm outline-none focus:border-green-600"
              />

              {filteredCategories.length > 0 ? (
                <div className="space-y-1">
                  {filteredCategories.map((category) => (
                    <button
                      key={category._id}
                      type="button"
                      onClick={() =>
                        handleCategorySelect(category.name)
                      }
                      className={`flex w-full items-center justify-between rounded-lg px-3 py-3 text-left text-sm transition hover:bg-green-50 ${
                        form.category === category.name
                          ? "bg-green-50 font-semibold text-green-800"
                          : "text-stone-700"
                      }`}
                    >
                      <span>{category.name}</span>

                      {form.category === category.name && (
                        <Check
                          size={17}
                          className="text-green-700"
                        />
                      )}
                    </button>
                  ))}
                </div>
              ) : (
                <p className="px-3 py-4 text-sm text-stone-500">
                  No matching categories found.
                </p>
              )}
            </div>
          )}
        </div>

        {/* Admin-only Add Category */}
        {isAdmin && (
          <div className="rounded-xl border border-stone-200 bg-stone-50 p-4 space-y-3">
            <p className="text-sm font-semibold text-stone-700">
              Add New Category
            </p>

            <div className="flex flex-col gap-3 sm:flex-row">
              <input
                type="text"
                value={newCategoryName}
                onChange={(e) =>
                  setNewCategoryName(e.target.value)
                }
                placeholder="Enter a new category name"
                className="flex-1 rounded-lg border border-stone-300 bg-white px-4 py-3 text-sm outline-none focus:border-green-600 focus:ring-2 focus:ring-green-600/10"
              />

              <button
                type="button"
                onClick={handleAddCategory}
                disabled={categoryLoading}
                className="flex items-center justify-center gap-2 rounded-lg bg-green-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {categoryLoading ? (
                  <>
                    <Loader2
                      size={17}
                      className="animate-spin"
                    />
                    Adding...
                  </>
                ) : (
                  <>
                    <Plus size={17} />
                    Add Category
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {/* Saved Categories */}
        <div className="rounded-xl border border-stone-200 p-4">
          <div className="mb-3 flex items-center justify-between">
            <h4 className="text-sm font-semibold text-stone-700">
              Saved Categories
            </h4>

            <span className="text-xs text-stone-500">
              {categories.length} categories
            </span>
          </div>

          {categories.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {categories.map((category) => (
                <button
                  key={category._id}
                  type="button"
                  onClick={() =>
                    handleCategorySelect(category.name)
                  }
                  className={`rounded-full border px-4 py-2 text-sm font-medium transition ${
                    form.category === category.name
                      ? "border-green-600 bg-green-100 text-green-800"
                      : "border-green-200 bg-green-50 text-green-800 hover:bg-green-100"
                  }`}
                >
                  {category.name}
                </button>
              ))}
            </div>
          ) : (
            <p className="text-sm text-stone-500">
              No categories available yet.
            </p>
          )}
        </div>

        {/* Category Messages */}
        {categoryError && (
          <p className="text-sm text-red-600">
            {categoryError}
          </p>
        )}

        {categorySuccess && (
          <p className="text-sm text-green-700">
            {categorySuccess}
          </p>
        )}
      </section>

      {/* Blog Content */}
      <section className="space-y-3">
        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-stone-700">
            Blog Content
          </h3>

          <p className="mt-1 text-sm text-stone-500">
            Write the complete story you want to share.
          </p>
        </div>

        <textarea
          name="content"
          value={form.content}
          onChange={handleChange}
          placeholder="Start writing your travel story here..."
          rows={12}
          required
          className={`${inputClass} min-h-56 resize-y leading-7`}
        />
      </section>

      {/* Footer Buttons */}
      <div className="flex flex-col-reverse gap-3 border-t border-stone-100 pt-5 sm:flex-row sm:justify-end">
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="rounded-xl border border-stone-200 px-6 py-3 text-sm font-semibold text-stone-600 transition hover:bg-stone-50 disabled:opacity-50"
          >
            Cancel
          </button>
        )}

        <button
          type="submit"
          disabled={loading || categories.length === 0}
          className="flex items-center justify-center gap-2 rounded-xl bg-green-700 px-7 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? (
            <>
              <Loader2
                size={18}
                className="animate-spin"
              />
              {isEditing ? "Updating..." : "Publishing..."}
            </>
          ) : (
            <>
              {isEditing ? (
                <Pencil size={18} />
              ) : (
                <Plus size={18} />
              )}

              {isEditing ? "Update Blog" : "Publish Blog"}
            </>
          )}
        </button>
      </div>
    </form>
  );
}
