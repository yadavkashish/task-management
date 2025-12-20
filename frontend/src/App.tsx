import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { useState, useEffect } from "react";
import { io } from "socket.io-client";

import Dashboard from "./pages/Dashboard";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Profile from "./pages/Profile";
import Home from "./pages/Home";
import Collab from "./pages/Collab";

import Header from "./components/Header";
import ProtectedRoute from "./components/ProtectedRoute";
import { getProfile } from "./api/auth";

// Define API and Socket OUTSIDE the component
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
const socket = io(API_BASE_URL, { withCredentials: true });

function RouteTracker() {
  const location = useLocation();

  useEffect(() => {
    sessionStorage.setItem("lastPath", location.pathname);
  }, [location.pathname]);

  return null;
}

export default function App() {
  const [user, setUser] = useState<{ uid: string; email: string } | null>(null);
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [notifications, setNotifications] = useState<any[]>([]);

  // Initialize auth
  useEffect(() => {
    async function initAuth() {
      try {
        const data = await getProfile();
        if (data?.user) {
          setUser({ uid: data.user.id, email: data.user.email });
        }
      } catch {
        setUser(null);
      } finally {
        setIsInitialLoading(false);
      }
    }
    initAuth();
  }, []);

  // Fetch notifications and listen for real-time updates
  useEffect(() => {
    if (user?.uid) {
      // Join socket room
      socket.emit("join", user.uid);

      // Fetch initial notifications
      fetch(`${API_BASE_URL}/api/notifications`, { credentials: 'include' })
        .then(r => r.json())
        .then(data => setNotifications(Array.isArray(data) ? data : []))
        .catch(err => console.error('Failed to fetch notifications:', err));

      // Listen for real-time notifications
      const handleNewNotification = (notification: any) => {
        setNotifications(prev => [notification, ...prev]);
      };

      socket.on("notification:new", handleNewNotification);

      // Cleanup
      return () => {
        socket.off("notification:new", handleNewNotification);
      };
    }
  }, [user]);

  const handleLogout = () => {
    setUser(null);
    setNotifications([]);
  };

  const unreadCount = notifications.filter((n: any) => !n.read).length;

  if (isInitialLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="animate-spin h-8 w-8 border-2 border-indigo-600 border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <BrowserRouter>
      <RouteTracker />
      <Header user={user} handleLogout={handleLogout} unreadNotifications={unreadCount} />

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login setUser={setUser} />} />
        <Route path="/register" element={<Register />} />

        <Route element={<ProtectedRoute user={user} />}>
          <Route path="/dashboard" element={<Dashboard user={user} />} />
          <Route path="/collab" element={<Collab user={user} />} />
          <Route path="/profile" element={<Profile user={user} />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}