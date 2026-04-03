import { Moon, Sun, Shield } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link, NavLink } from "react-router-dom";

function Navbar() {
  const [theme, setTheme] = useState(() => {
    const saved = window.localStorage.getItem("cg-theme");
    return saved === "violet" ? "violet" : "midnight";
  });

  useEffect(() => {
    document.documentElement.dataset.cgTheme = theme;
    window.localStorage.setItem("cg-theme", theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((t) => (t === "midnight" ? "violet" : "midnight"));
  };

  const toggleIcon = useMemo(() => {
    return theme === "midnight" ? <Moon size={16} /> : <Sun size={16} />;
  }, [theme]);

  return (
    <header className="sticky top-0 z-30 border-b border-slate-800 bg-bg/70 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link to="/" className="flex items-center gap-2 font-semibold">
          <Shield className="text-accent" />
          ChainGuard
        </Link>
        <div className="flex items-center gap-3">
          <nav className="hidden gap-6 text-sm md:flex">
            <NavLink to="/" className="hover:text-accent">
              Analyze
            </NavLink>
            <NavLink to="/insights" className="hover:text-accent">
              Insights
            </NavLink>
            <NavLink to="/about" className="hover:text-accent">
              About
            </NavLink>
          </nav>

          <button
            onClick={toggleTheme}
            className="flex items-center gap-2 rounded-xl border border-slate-800 bg-bg/20 px-3 py-2 text-sm text-slate-200 hover:bg-bg/40"
            aria-label="Toggle theme"
            title="Toggle theme"
          >
            <span className="text-accent">{toggleIcon}</span>
            <span className="hidden sm:inline">{theme === "midnight" ? "Violet" : "Midnight"}</span>
          </button>
        </div>
      </div>
    </header>
  );
}

export default Navbar;
