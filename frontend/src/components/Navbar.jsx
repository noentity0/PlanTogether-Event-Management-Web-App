import { useEffect, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { CalendarDays, LogIn, LogOut, Moon, Plus, Sun, UserRound, Compass } from "lucide-react";

import { useAuth } from "../context/AuthContext";
import Button from "./ui/Button";

function Navbar() {
  const { isAuthenticated, logout, user } = useAuth();
  const navigate = useNavigate();
  const [theme, setTheme] = useState(() => localStorage.getItem("plantogether:theme") || "system");

  useEffect(() => {
    const applyTheme = () => {
      const dark = theme === "dark" || (theme === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
      document.documentElement.classList.toggle("dark", dark);
    };
    applyTheme();
    localStorage.setItem("plantogether:theme", theme);
    if (theme !== "system") return undefined;
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    media.addEventListener("change", applyTheme);
    return () => media.removeEventListener("change", applyTheme);
  }, [theme]);

  async function handleLogout() {
    await logout();
    navigate("/");
  }

  const navLinkClass = ({ isActive }) => `inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition ${isActive ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-muted hover:text-foreground"}`;

  return (
    <header className="sticky top-0 z-30 border-b border-border/80 bg-background/90 backdrop-blur-md">
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <Link to="/" className="flex shrink-0 items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground"><CalendarDays size={18} /></span>
          <span><span className="block text-sm font-bold tracking-tight text-foreground">PlanTogether</span><span className="hidden text-xs text-muted-foreground sm:block">Gather around what matters</span></span>
        </Link>

        <nav aria-label="Main navigation" className="hidden items-center gap-1 md:flex">
          <NavLink to="/" className={navLinkClass}>Home</NavLink>
          <NavLink to="/explore" className={navLinkClass}><Compass size={15} />Explore</NavLink>
          {isAuthenticated && <NavLink to="/create" className={navLinkClass}><Plus size={15} />Create</NavLink>}
          {isAuthenticated && <NavLink to="/profile" className={navLinkClass}><UserRound size={15} />Profile</NavLink>}
        </nav>

        <div className="flex items-center gap-2">
          {isAuthenticated && <span className="hidden max-w-36 truncate text-sm text-muted-foreground lg:block">{user?.name || user?.email}</span>}
          <Button variant="ghost" size="sm" aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`} title="Toggle light and dark theme" onClick={() => setTheme((current) => current === "dark" ? "light" : "dark")} className="h-9 w-9 px-0">
            {theme === "dark" ? <Sun size={17} /> : <Moon size={17} />}
          </Button>
          {isAuthenticated ? <Button variant="secondary" size="sm" onClick={handleLogout} className="hidden sm:inline-flex"><LogOut size={15} />Logout</Button> : <><Button as={Link} to="/login" variant="secondary" size="sm"><LogIn size={15} />Login</Button><Button as={Link} to="/register" size="sm" className="hidden sm:inline-flex">Get started</Button></>}
        </div>
      </div>
      <nav aria-label="Mobile navigation" className="flex gap-1 overflow-x-auto px-4 pb-2 md:hidden">
        <NavLink to="/" className={navLinkClass}>Home</NavLink>
        <NavLink to="/explore" className={navLinkClass}><Compass size={15} />Explore</NavLink>
        {isAuthenticated && <NavLink to="/create" className={navLinkClass}><Plus size={15} />Create</NavLink>}
        {isAuthenticated && <NavLink to="/profile" className={navLinkClass}><UserRound size={15} />Profile</NavLink>}
        {isAuthenticated && <button type="button" onClick={handleLogout} className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground"><LogOut size={15} />Logout</button>}
      </nav>
    </header>
  );
}

export default Navbar;
