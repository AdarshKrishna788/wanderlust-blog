
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

import {
  Compass,
  Globe2,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  MapPin,
  ShieldCheck,
} from "lucide-react";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const user = await login(email, password);

      navigate(user.role === "user" ? "/Home" : "/admin");
    } catch (err) {
      setError(
        err.response?.data?.message || "Invalid email or password. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-stone-50 flex items-center justify-center px-4 py-10">

      {/* Main Container */}
      <div className="w-full max-w-5xl grid md:grid-cols-2 bg-white rounded-3xl shadow-2xl overflow-hidden border border-stone-100">

        {/* Left Side - Travel Image */}
        <div className="hidden md:flex relative min-h-[650px] bg-green-950">

          <img
            src="https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=85"
            alt="Beautiful mountain travel destination"
            className="absolute inset-0 w-full h-full object-cover opacity-65"
          />

          <div className="absolute inset-0 bg-gradient-to-t from-green-950 via-green-950/30 to-transparent"></div>

          <div className="relative z-10 flex flex-col justify-between p-10 text-white w-full">

            {/* Logo */}
            <Link to="/Home" className="flex items-center gap-3">
              <div className="bg-white/15 backdrop-blur-md p-3 rounded-xl border border-white/20">
                <Compass size={30} />
              </div>

              <span className="text-2xl font-bold tracking-wide">
                Wanderlust
              </span>
            </Link>

            {/* Travel Text */}
            <div className="mb-5">

              <div className="flex items-center gap-2 text-green-200 text-sm font-semibold uppercase tracking-[3px] mb-5">
                <MapPin size={17} />
                Discover the World
              </div>

              <h1 className="text-4xl lg:text-5xl font-extrabold leading-tight mb-5">
                Every journey
                <br />
                begins with a
                <br />
                <span className="text-green-300">
                  single step.
                </span>
              </h1>

              <p className="text-stone-200 leading-relaxed max-w-sm">
                Explore breathtaking destinations, discover inspiring travel
                stories, and create unforgettable memories with Wanderlust.
              </p>

              <div className="flex items-center gap-2 mt-8 text-sm text-green-100">
                <Globe2 size={19} />
                Your adventure starts here.
              </div>

            </div>

          </div>
        </div>

        {/* Right Side - Login Form */}
        <div className="flex flex-col justify-center p-7 sm:p-10 lg:p-14">

          {/* Mobile Logo */}
          <Link
            to="/Home"
            className="md:hidden flex justify-center items-center gap-2 mb-8"
          >
            <Compass className="text-green-700" size={32} />

            <span className="text-2xl font-extrabold text-stone-800">
              Wander<span className="text-green-700">lust</span>
            </span>
          </Link>

          {/* Heading */}
          <div className="mb-8">

            <div className="inline-flex items-center gap-2 bg-green-50 text-green-700 px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider mb-5">
              <ShieldCheck size={16} />
              Welcome Back
            </div>

            <h2 className="text-3xl lg:text-4xl font-extrabold text-stone-800 tracking-tight">
              Sign in to your
              <span className="block text-green-700 mt-1">
                Wanderlust account
              </span>
            </h2>

            <p className="text-stone-500 mt-4 leading-relaxed text-sm">
              Your next adventure is just a login away. Sign in and continue
              exploring the world.
            </p>

          </div>

          {/* Error Message */}
          {error && (
            <div
              role="alert"
              className="bg-red-50 border border-red-200 text-red-600 rounded-xl px-4 py-3 mb-5 text-sm"
            >
              {error}
            </div>
          )}

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="space-y-5">

            {/* Email */}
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
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  className="w-full pl-12 pr-4 py-3.5 bg-stone-50 border border-stone-200 rounded-xl outline-none transition focus:bg-white focus:border-green-600 focus:ring-4 focus:ring-green-100"
                />

              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-semibold text-stone-700 mb-2">
                Password
              </label>

              <div className="relative">

                <Lock
                  size={19}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400"
                />

                <input
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full pl-12 pr-12 py-3.5 bg-stone-50 border border-stone-200 rounded-xl outline-none transition focus:bg-white focus:border-green-600 focus:ring-4 focus:ring-green-100"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-stone-400 hover:text-green-700"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <EyeOff size={19} />
                  ) : (
                    <Eye size={19} />
                  )}
                </button>

              </div>
            </div>

            {/* Login Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-3 bg-green-700 text-white py-4 rounded-xl font-bold shadow-lg shadow-green-700/20 hover:bg-green-800 hover:shadow-xl transition-all duration-300 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <span className="w-5 h-5 border-2 border-white/40 border-t-white rounded-full animate-spin"></span>
                  Signing in...
                </>
              ) : (
                <>
                  Sign In
                  <ArrowRight size={19} />
                </>
              )}
            </button>

          </form>

          {/* Register Link */}
          <div className="text-center mt-8">

            <p className="text-sm text-stone-500">
              Don't have an account?
              <Link
                to="/register"
                className="ml-2 text-green-700 font-bold hover:text-green-900 transition"
              >
                Create Account
              </Link>
            </p>

          </div>

          {/* Footer */}
          <div className="border-t border-stone-100 mt-8 pt-6 text-center">

            <p className="text-xs text-stone-400 flex items-center justify-center gap-2">
              <ShieldCheck size={15} className="text-green-600" />
              Your journey, your stories, your Wanderlust.
            </p>

          </div>

        </div>
      </div>
    </div>
  );
}
