
import { Link, useNavigate } from "react-router-dom";
import {
  Menu,
  X,
  Compass,
  UserRound,
  User,
  Pencil,
  LogOut,
  ChevronDown,
  LayoutDashboard,
  Home,
} from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const profileRef = useRef(null);

  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const dashboardPath =
    user?.role === "admin" ? "/admin" : "/user-dashboard";

  const dashboardLabel =
    user?.role === "admin" ? "Admin Dashboard" : "My Dashboard";

  const closeMenu = () => {
    setOpen(false);
    setProfileOpen(false);
  };

  // Navigate Home and always scroll to the top
  const handleHomeClick = (event) => {
    event.preventDefault();
    closeMenu();

    if (window.location.pathname === "/Home") {
      window.scrollTo({
        top: 0,
        left: 0,
        behavior: "smooth",
      });
    } else {
      navigate("/Home");

      window.setTimeout(() => {
        window.scrollTo({
          top: 0,
          left: 0,
          behavior: "instant",
        });
      }, 0);
    }
  };

  // Navigate to Dashboard and always scroll to the top
  const handleDashboardClick = (event) => {
    event.preventDefault();
    closeMenu();

    if (window.location.pathname === dashboardPath) {
      window.scrollTo({
        top: 0,
        left: 0,
        behavior: "smooth",
      });
    } else {
      navigate(dashboardPath);

      window.setTimeout(() => {
        window.scrollTo({
          top: 0,
          left: 0,
          behavior: "instant",
        });
      }, 0);
    }
  };

  // Logout and redirect to Home
  const handleLogout = async () => {
    try {
      closeMenu();

      await logout();

      navigate("/Home", { replace: true });

      window.setTimeout(() => {
        window.scrollTo({
          top: 0,
          left: 0,
          behavior: "instant",
        });
      }, 0);
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  // Close profile dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        profileRef.current &&
        !profileRef.current.contains(event.target)
      ) {
        setProfileOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Close mobile menu when switching to desktop
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768) {
        setOpen(false);
        setProfileOpen(false);
      }
    };

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  return (
    <header className="sticky top-0 z-50 border-b border-stone-200 bg-white shadow-sm">
      <nav className="container-custom flex h-[72px] items-center justify-between px-4 sm:h-20">

        {/* Logo */}
        <Link
          to="/Home"
          onClick={handleHomeClick}
          className="flex min-w-0 items-center gap-2"
        >
          <Compass
            size={27}
            className="shrink-0 text-green-700"
          />

          <span className="truncate text-xl font-bold tracking-tight sm:text-2xl">
            Wanderlust
          </span>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden items-center gap-7 md:flex">

          {/* Home */}
          <Link
            to="/Home"
            onClick={handleHomeClick}
            className="inline-flex items-center gap-2 font-medium text-stone-600 transition hover:text-green-700"
          >
            <Home size={18} />
            Home
          </Link>

          {/* Desktop Dashboard */}
          {user && (
            <Link
              to={dashboardPath}
              onClick={handleDashboardClick}
              className="inline-flex items-center gap-2 font-medium text-stone-600 transition hover:text-green-700"
            >
              <LayoutDashboard size={18} />
              Dashboard
            </Link>
          )}

          {/* Desktop Username Profile Dropdown */}
          {user && (
            <div className="relative" ref={profileRef}>
              <button
                type="button"
                onClick={() => setProfileOpen((prev) => !prev)}
                className="flex items-center gap-2 rounded-full px-3 py-2 font-medium text-stone-700 transition hover:bg-green-50 hover:text-green-700"
                aria-label="Open profile menu"
                aria-expanded={profileOpen}
              >
                <UserRound size={21} />

                <span className="max-w-[140px] truncate">
                  {user.name || "My Profile"}
                </span>

                <ChevronDown
                  size={16}
                  className={`transition-transform duration-200 ${
                    profileOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {profileOpen && (
                <div className="absolute right-0 top-12 z-50 w-64 overflow-hidden rounded-2xl border border-stone-100 bg-white py-2 shadow-xl">

                  {/* Profile Link */}
                  <Link
                    to="/profile"
                    onClick={closeMenu}
                    className="flex items-center gap-3 border-b border-stone-100 px-5 py-4 transition hover:bg-green-50"
                  >
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-green-100 text-green-700">
                      <User size={22} />
                    </div>

                    <div className="min-w-0">
                      <p className="truncate font-semibold text-stone-800">
                        {user.name || "User"}
                      </p>

                      <p className="truncate text-xs text-stone-500">
                        Edit Profile
                      </p>
                    </div>

                    <Pencil
                      size={16}
                      className="ml-auto shrink-0 text-green-700"
                    />
                  </Link>

                  {/* Logout */}
                  <div className="p-2">
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm text-red-600 transition hover:bg-red-50"
                    >
                      <LogOut size={17} />
                      Logout
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Guest Login */}
          {!user && (
            <Link
              to="/login"
              className="rounded-full bg-green-700 px-5 py-2.5 font-medium text-white transition hover:bg-green-800"
            >
              Login
            </Link>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-stone-700 transition hover:bg-stone-100 md:hidden"
          onClick={() => setOpen((prev) => !prev)}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
        >
          {open ? <X size={25} /> : <Menu size={25} />}
        </button>
      </nav>

      {/* Mobile Navigation */}
      {open && (
        <div className="border-t border-stone-200 bg-white px-4 pb-6 pt-4 shadow-lg md:hidden">
          <div className="mx-auto flex max-w-xl flex-col gap-2">

            {/* Mobile Profile First */}
            {user && (
              <Link
                to="/profile"
                onClick={closeMenu}
                className="mb-2 flex items-center gap-3 rounded-2xl border border-green-100 bg-green-50 p-4 transition hover:bg-green-100"
              >
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white text-green-700 shadow-sm">
                  <User size={23} />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-stone-800">
                    {user.name || "User"}
                  </p>

                  <p className="truncate text-sm text-stone-500">
                    {user.email}
                  </p>

                  <p className="mt-1 flex items-center gap-1 text-xs font-semibold text-green-700">
                    <Pencil size={12} />
                    Edit Profile
                  </p>
                </div>

                <ChevronDown
                  size={18}
                  className="-rotate-90 shrink-0 text-green-700"
                />
              </Link>
            )}

            {/* Mobile Home */}
            <Link
              to="/Home"
              onClick={handleHomeClick}
              className="flex min-h-12 items-center gap-3 rounded-xl px-4 font-medium text-stone-700 transition hover:bg-green-50 hover:text-green-700"
            >
              <Home size={20} />
              Home
            </Link>

            {/* Mobile Dashboard */}
            {user && (
              <Link
                to={dashboardPath}
                onClick={handleDashboardClick}
                className="flex min-h-12 items-center gap-3 rounded-xl px-4 font-medium text-stone-700 transition hover:bg-green-50 hover:text-green-700"
              >
                <LayoutDashboard size={20} />
                {dashboardLabel}
              </Link>
            )}

            {/* Logout */}
            {user && (
              <button
                type="button"
                onClick={handleLogout}
                className="flex min-h-12 w-full items-center gap-3 rounded-xl px-4 text-left font-medium text-red-600 transition hover:bg-red-50"
              >
                <LogOut size={20} />
                Logout
              </button>
            )}

            {/* Guest Login */}
            {!user && (
              <Link
                to="/login"
                onClick={closeMenu}
                className="mt-2 flex min-h-12 items-center justify-center gap-2 rounded-xl bg-green-700 px-5 font-semibold text-white shadow-sm transition hover:bg-green-800"
              >
                <UserRound size={19} />
                Login
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
