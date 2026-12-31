
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import { AuthProvider } from "./context/AuthContext";
import BlogComments from "./pages/BlogComments";
import ProtectedRoute from "./components/ProtectedRoute";
import ScrollToSection from "./components/ScrollToSection";

import Home from "./pages/Home";
import BlogDetails from "./pages/BlogDetails";
import Login from "./pages/Login";
import Register from "./pages/Register";
import AdminDashboard from "./pages/AdminDashboard";
import Profile from "./pages/Profile";
import Terms from "./pages/Terms";
import Privacy from "./pages/Privacy";
import UserDashboard from "./pages/UserDashboard";
import BlogStatus from "./pages/BlogStatus";
import MyPublication from "./pages/MyPublication";

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ScrollToSection />

        <div className="min-h-screen flex flex-col">
          <main className="flex-1">
            <Routes>
              {/* Home */}
              <Route
                path="/"
                element={<Navigate to="/Home" replace />}
              />

              <Route path="/Home" element={<Home />} />

              {/* Blog Details */}
              <Route
                path="/blog/:slug"
                element={<BlogDetails />}
              />

              {/* Blog Comments */}
              <Route
                path="/blog/:slug/comments"
                element={<BlogComments />}
              />

              {/* Authentication */}
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />

              {/* Public Pages */}
              <Route path="/terms" element={<Terms />} />
              <Route path="/privacy" element={<Privacy />} />

              {/* User Pages */}
              <Route
                path="/profile"
                element={
                  <ProtectedRoute>
                    <Profile />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/user-dashboard"
                element={
                  <ProtectedRoute>
                    <UserDashboard />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/user-dashboard/status"
                element={
                  <ProtectedRoute>
                    <BlogStatus />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/my-publication"
                element={
                  <ProtectedRoute>
                    <MyPublication />
                  </ProtectedRoute>
                }
              />

              {/* Admin */}
              <Route
                path="/admin"
                element={
                  <ProtectedRoute adminOnly>
                    <AdminDashboard />
                  </ProtectedRoute>
                }
              />

              {/* Unknown URL */}
              <Route
                path="*"
                element={<Navigate to="/Home" replace />}
              />
            </Routes>
          </main>
        </div>
      </AuthProvider>
    </BrowserRouter>
  );
}
