
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  UserRound,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Save,
  ShieldCheck,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";
import Navbar from "../components/Navbar";

export default function Profile() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: user?.name || "",
    email: user?.email || "",
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (form.newPassword && form.newPassword !== form.confirmPassword) {
      setError("New passwords do not match.");
      return;
    }

    if (form.newPassword && !form.currentPassword) {
      setError("Enter your current password to change it.");
      return;
    }

    if (!form.newPassword) {
      setError("Please enter a new password.");
      return;
    }

    try {
      setLoading(true);

      const response = await api.put("/users/profile", {
        name: form.name,
        email: form.email,
        currentPassword: form.currentPassword,
        newPassword: form.newPassword,
      });

      if (!response.data.user) {
        throw new Error("Profile update could not be verified.");
      }

      localStorage.setItem(
        "user",
        JSON.stringify(response.data.user)
      );

      setSuccess("Your password has been updated successfully!");

      setForm((prev) => ({
        ...prev,
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      }));

      setShowCurrentPassword(false);
      setShowNewPassword(false);
      setShowConfirmPassword(false);

    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        "Unable to update your password. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-stone-50">
      <Navbar />

      <main className="container-custom px-5 py-12 md:py-16">
        <div className="max-w-3xl mx-auto">

          <div className="mb-8">
            <p className="text-green-700 text-sm font-bold uppercase tracking-[2px]">
              Account Settings
            </p>

            <h1 className="text-3xl md:text-4xl font-extrabold text-stone-900 mt-3">
              Edit Your Profile
            </h1>

            <p className="text-stone-500 mt-3">
              View your personal information and manage your password.
            </p>
          </div>

          <div className="bg-white rounded-3xl shadow-sm border border-stone-200 overflow-hidden">

            <div className="bg-gradient-to-r from-green-800 to-green-600 px-7 py-8 md:px-10">
              <div className="flex items-center gap-5">
                <div className="w-20 h-20 rounded-full bg-white/15 border-2 border-white/30 flex items-center justify-center text-white">
                  <UserRound size={38} />
                </div>

                <div>
                  <h2 className="text-xl md:text-2xl font-bold text-white">
                    {user?.name || "Your Profile"}
                  </h2>

                  <p className="text-green-100 text-sm mt-1">
                    Manage your Wanderlust account
                  </p>
                </div>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="p-6 md:p-10">

              <div className="mb-9">
                <h3 className="text-lg font-bold text-stone-900">
                  Personal Information
                </h3>

                <p className="text-sm text-stone-500 mt-1 mb-6">
                  Your registered name and email address.
                </p>

                {/* Non-editable Name */}
                <div className="mb-5">
                  <label className="block text-sm font-semibold text-stone-700 mb-2">
                    Full Name
                  </label>

                  <div className="relative">
                    <UserRound
                      size={19}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400"
                    />

                    <input
                      type="text"
                      value={form.name}
                      readOnly
                      className="w-full pl-12 pr-4 py-3.5 rounded-xl border border-stone-200 bg-stone-100 text-stone-500 cursor-not-allowed outline-none"
                    />
                  </div>
                </div>

                {/* Non-editable Email */}
                <div>
                  <label className="block text-sm font-semibold text-stone-700 mb-2">
                    Email Address
                  </label>

                  <div className="relative">
                    <Mail
                      size={19}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400"
                    />

                    <input
                      type="email"
                      value={form.email}
                      readOnly
                      className="w-full pl-12 pr-4 py-3.5 rounded-xl border border-stone-200 bg-stone-100 text-stone-500 cursor-not-allowed outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="border-t border-stone-100 my-8" />

              <div className="mb-8">
                <h3 className="text-lg font-bold text-stone-900">
                  Change Password
                </h3>

                <p className="text-sm text-stone-500 mt-1 mb-6">
                  Enter your current password to create a new password.
                </p>

                {/* Current Password */}
                <div className="mb-5">
                  <label className="block text-sm font-semibold text-stone-700 mb-2">
                    Current Password
                  </label>

                  <div className="relative">
                    <Lock
                      size={19}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400"
                    />

                    <input
                      type={showCurrentPassword ? "text" : "password"}
                      name="currentPassword"
                      value={form.currentPassword}
                      onChange={handleChange}
                      required
                      placeholder="Enter current password"
                      autoComplete="current-password"
                      className="w-full pl-12 pr-12 py-3.5 rounded-xl border border-stone-200 bg-stone-50 outline-none focus:border-green-600 focus:ring-4 focus:ring-green-600/10 transition"
                    />

                    <button
                      type="button"
                      onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-stone-400 hover:text-green-700"
                      aria-label="Toggle current password visibility"
                    >
                      {showCurrentPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                    </button>
                  </div>
                </div>

                {/* New Password */}
                <div className="mb-5">
                  <label className="block text-sm font-semibold text-stone-700 mb-2">
                    New Password
                  </label>

                  <div className="relative">
                    <input
                      type={showNewPassword ? "text" : "password"}
                      name="newPassword"
                      value={form.newPassword}
                      onChange={handleChange}
                      required
                      minLength={8}
                      placeholder="Enter new password"
                      autoComplete="new-password"
                      className="w-full pl-4 pr-12 py-3.5 rounded-xl border border-stone-200 bg-stone-50 outline-none focus:border-green-600 focus:ring-4 focus:ring-green-600/10 transition"
                    />

                    <button
                      type="button"
                      onClick={() => setShowNewPassword(!showNewPassword)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-stone-400 hover:text-green-700"
                      aria-label="Toggle new password visibility"
                    >
                      {showNewPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                    </button>
                  </div>
                </div>

                {/* Confirm Password */}
                <div>
                  <label className="block text-sm font-semibold text-stone-700 mb-2">
                    Confirm New Password
                  </label>

                  <div className="relative">
                    <input
                      type={showConfirmPassword ? "text" : "password"}
                      name="confirmPassword"
                      value={form.confirmPassword}
                      onChange={handleChange}
                      required
                      minLength={8}
                      placeholder="Confirm new password"
                      autoComplete="new-password"
                      className="w-full pl-4 pr-12 py-3.5 rounded-xl border border-stone-200 bg-stone-50 outline-none focus:border-green-600 focus:ring-4 focus:ring-green-600/10 transition"
                    />

                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-stone-400 hover:text-green-700"
                      aria-label="Toggle confirm password visibility"
                    >
                      {showConfirmPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                    </button>
                  </div>
                </div>
              </div>

              {error && (
                <div className="mb-5 p-4 bg-red-50 border border-red-200 text-red-600 rounded-xl text-sm">
                  {error}
                </div>
              )}

              {success && (
                <div className="mb-5 p-4 bg-green-50 border border-green-200 text-green-700 rounded-xl text-sm">
                  {success}
                </div>
              )}

              <div className="flex items-start gap-3 bg-stone-50 rounded-xl p-4 mb-7">
                <ShieldCheck
                  size={21}
                  className="text-green-700 shrink-0 mt-0.5"
                />

                <p className="text-xs text-stone-500 leading-6">
                  Your account information is protected. Your current password
                  is verified before a new password is saved.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 flex items-center justify-center gap-2 bg-green-700 hover:bg-green-800 disabled:opacity-60 disabled:cursor-not-allowed text-white font-semibold py-4 rounded-xl transition shadow-lg shadow-green-900/10"
                >
                  <Save size={19} />
                  {loading ? "Saving Changes..." : "Update Password"}
                </button>

                <button
                  type="button"
                  onClick={() => navigate("/Home")}
                  className="px-8 py-4 rounded-xl border border-stone-200 text-stone-600 font-semibold hover:bg-stone-50 transition"
                >
                  Cancel
                </button>
              </div>

            </form>
          </div>
        </div>
      </main>
    </div>
  );
}
