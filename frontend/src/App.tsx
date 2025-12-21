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

/* =======================
   Config
======================= */

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
const socket = io(API_BASE_URL, { withCredentials: true });

/* =======================
   Types
======================= */

interface User {
  uid: string;
  email: string;
}

interface Notification {
  id: string;
  message: string;
  read: boolean;
  createdAt: string;
}

/* =======================
   Helpers
======================= */

function RouteTracker() {
  const location = useLocation();

  useEffect(() => {
    sessionStorage.setItem("lastPath", location.pathname);
  }, [location.pathname]);

  return null;
}

/* =======================
   App
======================= */

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [notifications, setNotifications] = useState<Notification[]>([]);

  /* =======================
     Init auth
  ======================= */

  useEffect(() => {
    const initAuth = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/user/me`, {
          credentials: "include"
        });

        if (!res.ok) throw new Error("Not authenticated");

        const data = await res.json();

        setUser({
          uid: data.id,
          email: data.email
        });
      } catch {
        setUser(null);
      } finally {
        setIsInitialLoading(false);
      }
    };

    initAuth();
  }, []);

  /* =======================
     Notifications + socket
  ======================= */

  useEffect(() => {
    if (!user?.uid) return;

    socket.emit("join", user.uid);

    fetch(`${API_BASE_URL}/api/notifications`, {
      credentials: "include"
    })
      .then(res => res.json())
      .then((data: Notification[]) =>
        setNotifications(Array.isArray(data) ? data : [])
      )
      .catch(err =>
        console.error("Failed to fetch notifications:", err)
      );

    const handleNewNotification = (notification: Notification) => {
      setNotifications(prev => [notification, ...prev]);
    };

    socket.on("notification:new", handleNewNotification);

    return () => {
      socket.off("notification:new", handleNewNotification);
    };
  }, [user]);

  /* =======================
     Logout
  ======================= */

  const handleLogout = () => {
    setUser(null);
    setNotifications([]);
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  /* =======================
     Loading screen
  ======================= */

  if (isInitialLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="animate-spin h-8 w-8 border-2 border-indigo-600 border-t-transparent rounded-full" />
      </div>
    );
  }

  /* =======================
     Routes
  ======================= */

  return (
    <BrowserRouter>
      <RouteTracker />

      <Header
        user={user}
        handleLogout={handleLogout}
        unreadNotifications={unreadCount}
      />

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login setUser={setUser} />} />
        <Route path="/register" element={<Register />} />

        <Route element={<ProtectedRoute user={user} />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/collab" element={<Collab user={user} />} />
          <Route path="/profile" element={<Profile />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
