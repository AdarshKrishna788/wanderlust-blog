
import { Compass, ArrowRight } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Footer() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const handleHomeClick = (event) => {
    event.preventDefault();

    if (window.location.pathname === "/Home") {
      window.scrollTo({
        top: 0,
        left: 0,
        behavior: "smooth",
      });
    } else {
      navigate("/Home");

      requestAnimationFrame(() => {
        window.scrollTo({
          top: 0,
          left: 0,
          behavior: "instant",
        });
      });
    }
  };

  const handleJoinCommunity = () => {
    if (!user) {
      navigate("/login");
      return;
    }

    if (user.role === "admin") {
      navigate("/admin");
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
    <footer className="mt-20 bg-gradient-to-br from-stone-950 via-stone-900 to-black text-white">
      <div className="container-custom px-6 py-16">
        <div className="grid grid-cols-1 gap-12 sm:grid-cols-2 lg:grid-cols-3 lg:gap-14">

          {/* Brand */}
          <div className="max-w-md">
            <Link
              to="/Home"
              onClick={handleHomeClick}
              className="group inline-flex items-center gap-3 text-3xl font-extrabold tracking-tight"
            >
              <div className="rounded-xl bg-green-600 p-2.5 shadow-lg shadow-green-900/30 transition-all duration-300 group-hover:rotate-12 group-hover:bg-green-500">
                <Compass size={27} className="text-white" />
              </div>

              <span>
                Wander<span className="text-green-500">lust.</span>
              </span>
            </Link>

            <p className="mt-6 max-w-sm text-sm leading-8 text-stone-400">
              Discover beautiful places, explore new cultures, and find
              inspiration for your next adventure. Every journey begins
              with a story. Let yours begin here.
            </p>

            <div className="mt-6 h-1 w-16 rounded-full bg-green-600" />
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="relative mb-7 inline-block text-lg font-bold">
              Quick Links
              <span className="absolute -bottom-2 left-0 h-0.5 w-10 rounded-full bg-green-500" />
            </h3>

            <ul className="flex flex-col gap-4 text-sm text-stone-400">
              <li>
                <Link
                  to="/Home"
                  onClick={handleHomeClick}
                  className="inline-flex items-center transition-all duration-300 hover:translate-x-1 hover:text-green-400"
                >
                  Home
                </Link>
              </li>

              <li>
                <Link
                  to="/Home#blogs"
                  className="inline-flex items-center transition-all duration-300 hover:translate-x-1 hover:text-green-400"
                >
                  Explore Blogs
                </Link>
              </li>

              <li>
                <Link
                  to="/Home#categories"
                  className="inline-flex items-center transition-all duration-300 hover:translate-x-1 hover:text-green-400"
                >
                  Explore Categories
                </Link>
              </li>
            </ul>
          </div>

          {/* Stay Connected */}
          <div className="max-w-xs">
            <h3 className="relative mb-7 inline-block text-lg font-bold">
              Stay Connected
              <span className="absolute -bottom-2 left-0 h-0.5 w-10 rounded-full bg-green-500" />
            </h3>

            <p className="text-sm leading-7 text-stone-400">
              Explore the world, discover hidden gems, and get inspired
              to create unforgettable memories.
            </p>

            <button
              type="button"
              onClick={handleJoinCommunity}
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-green-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-green-900/30 transition-all duration-300 hover:-translate-y-1 hover:bg-green-500"
            >
              Join Our Community
              <ArrowRight size={16} />
            </button>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="mt-14 flex flex-col items-center justify-between gap-5 border-t border-stone-800 pt-7 md:flex-row">
          <p className="text-center text-sm text-stone-500">
            © {new Date().getFullYear()} Wanderlust. All Rights Reserved.
          </p>

          <p className="text-center text-sm text-stone-500">
            Made with <span className="text-red-500">♥</span> for travel lovers.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-5 text-sm text-stone-500">
            <Link
              to="/privacy"
              className="transition hover:text-green-400"
            >
              Privacy Policy
            </Link>

            <Link
              to="/terms"
              className="transition hover:text-green-400"
            >
              Terms & Conditions
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
