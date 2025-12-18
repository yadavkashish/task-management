import React from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  Layout,
  Home,
  Users,
  User as UserIcon,
  LogOut,
  LogIn,
  Menu,
  X,
  Grid
} from "lucide-react";

interface HeaderProps {
  user: { uid: string; email: string } | null;
  handleLogout: () => void;
}

export default function Header({
  user,
  handleLogout
}: HeaderProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const [isMenuOpen, setIsMenuOpen] = React.useState(false);

  const isActive = (path: string) => location.pathname === path;

  const go = (path: string) => {
    navigate(path);
    setIsMenuOpen(false);
  };

  return (
    <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">

        {/* Logo */}
        <div
          onClick={() => go("/")}
          className="flex items-center gap-3 cursor-pointer"
        >
          <div className="bg-indigo-600 p-2 rounded-lg">
            <Layout className="text-white" size={20} />
          </div>
          <span className="font-bold text-xl">TaskFlow</span>
        </div>

        {/* Desktop Navigation */}
        <div className="hidden md:flex items-center gap-2">

          {/* Public */}
          <NavButton
            active={isActive("/")}
            icon={<Home size={18} />}
            text="Home"
            onClick={() => go("/")}
          />

          {/* Private */}
          {user && (
            <>
              <NavButton
                active={isActive("/dashboard")}
                icon={<Grid size={18} />}
                text="Dashboard"
                onClick={() => go("/dashboard")}
              />

              <NavButton
                active={isActive("/collab")}
                icon={<Users size={18} />}
                text="Collab"
                onClick={() => go("/collab")}
              />

              <div className="w-px h-6 bg-slate-200 mx-2" />

              <NavButton
                active={isActive("/profile")}
                icon={<UserIcon size={18} />}
                text="Profile"
                onClick={() => go("/profile")}
              />

              <button
                onClick={handleLogout}
                className="p-2 rounded-lg text-slate-500 hover:text-red-500 hover:bg-red-50"
                title="Logout"
              >
                <LogOut size={18} />
              </button>
            </>
          )}

          {/* Auth (Logged Out) */}
          {!user && (
            <NavButton
              active={isActive("/login")}
              icon={<LogIn size={18} />}
              text="Login"
              onClick={() => go("/login")}
            />
          )}
        </div>

        {/* Mobile Toggle */}
        <button
          className="md:hidden p-2"
          onClick={() => setIsMenuOpen(!isMenuOpen)}
        >
          {isMenuOpen ? <X /> : <Menu />}
        </button>
      </div>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className="md:hidden border-t bg-white">
          <MobileNav
            text="Home"
            icon={<Home size={18} />}
            onClick={() => go("/")}
          />

          {user && (
            <>
              <MobileNav
                text="Dashboard"
                icon={<Grid size={18} />}
                onClick={() => go("/dashboard")}
              />
              <MobileNav
                text="Collab"
                icon={<Users size={18} />}
                onClick={() => go("/collab")}
              />
              <MobileNav
                text="Profile"
                icon={<UserIcon size={18} />}
                onClick={() => go("/profile")}
              />
              <MobileNav
                text="Logout"
                icon={<LogOut size={18} />}
                onClick={handleLogout}
              />
            </>
          )}

          {!user && (
            <MobileNav
              text="Login"
              icon={<LogIn size={18} />}
              onClick={() => go("/login")}
            />
          )}
        </div>
      )}
    </nav>
  );
}

/* ---------- Sub Components ---------- */

function NavButton({
  active,
  icon,
  text,
  onClick
}: {
  active: boolean;
  icon: React.ReactNode;
  text: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`px-4 py-2 rounded-lg flex items-center gap-2 text-sm
        ${
          active
            ? "bg-indigo-50 text-indigo-700"
            : "text-slate-600 hover:bg-slate-50"
        }`}
    >
      {icon}
      {text}
    </button>
  );
}

function MobileNav({
  icon,
  text,
  onClick
}: {
  icon: React.ReactNode;
  text: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="w-full flex items-center gap-3 px-4 py-3 hover:bg-slate-50"
    >
      {icon}
      {text}
    </button>
  );
}
