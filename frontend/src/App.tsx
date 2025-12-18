import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { useState, useEffect } from "react";

import Dashboard from "./pages/Dashboard";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Profile from "./pages/Profile";
import Home from "./pages/Home";
import Collab from "./pages/Collab";

import Header from "./components/Header";
import ProtectedRoute from "./components/ProtectedRoute";
import { getProfile } from "./api/auth";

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

  if (isInitialLoading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  return (
    <BrowserRouter>
      <RouteTracker />
      <Header user={user} handleLogout={() => setUser(null)} />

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
