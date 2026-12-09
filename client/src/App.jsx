
import { BrowserRouter, Routes, Route , Navigate} from "react-router-dom";

import { AuthProvider } from "./context/AuthContext";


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
    <ScrollToSection/>
      <AuthProvider>
        <div className="min-h-screen flex flex-col">
          

          <main className="flex-1">
            <Routes>
              <Route path="/" element={<Navigate to="/Home" replace />} />
              <Route path="/Home" element={<Home />} />
              <Route path="/blog/:slug" element={<BlogDetails />} />

              <Route path="/login" element={<Login />} />
              <Route path="/my-publication" element={<MyPublication />}/>
              <Route path="/register" element={<Register />} />
              <Route path="/terms" element={<Terms />} />
              <Route path="/privacy" element={<Privacy />} />
              <Route
                path="/admin"
                element={
                
                    <AdminDashboard />
                
                }
              />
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
            </Routes>
          </main>

          
        </div>
      </AuthProvider>
    
    </BrowserRouter>
  );
}
