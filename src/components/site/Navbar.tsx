import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";

const NAV = [
  { to: "/", label: "Home" },
  { to: "/about", label: "About Us" },
  { to: "/investments", label: "Investments" },
  { to: "/how-it-works", label: "How It Works" },
  { to: "/affiliate", label: "Affiliate" },
  { to: "/faq", label: "FAQ" },
  { to: "/contact", label: "Contact" },
] as const;

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "fixed top-0 inset-x-0 z-50 transition-all duration-300",
        scrolled ? "glass-strong border-b border-white/5 py-3" : "py-5",
      )}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 flex items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-2 shrink-0">
          <div className="grid h-9 w-9 place-items-center rounded-xl btn-primary-glow font-display font-bold">
            P
          </div>
          <span className="font-display text-xl font-bold tracking-tight">
            Prime<span className="gradient-text">Vest</span>
          </span>
        </Link>

        <nav className="hidden lg:flex items-center gap-1">
          {NAV.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              className="px-3 py-2 rounded-lg text-sm text-muted-foreground hover:text-foreground hover:bg-white/5 transition-colors"
              activeProps={{ className: "px-3 py-2 rounded-lg text-sm text-foreground bg-white/5" }}
              activeOptions={{ exact: n.to === "/" }}
            >
              {n.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            to="/auth"
            search={{ mode: "login" }}
            className="hidden sm:inline-flex items-center px-4 py-2 rounded-xl border border-white/10 text-sm font-medium hover:bg-white/5 transition-colors"
          >
            Login
          </Link>
          <Link
            to="/auth"
            search={{ mode: "signup" }}
            className="hidden sm:inline-flex items-center px-5 py-2 rounded-xl btn-primary-glow text-sm font-semibold"
          >
            Sign Up
          </Link>
          <button
            className="lg:hidden p-2 rounded-lg border border-white/10"
            onClick={() => setOpen(!open)}
            aria-label="Menu"
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {open && (
        <div className="lg:hidden mx-4 mt-3 glass p-4 space-y-1">
          {NAV.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              onClick={() => setOpen(false)}
              className="block px-3 py-2 rounded-lg text-sm text-muted-foreground hover:text-foreground hover:bg-white/5"
            >
              {n.label}
            </Link>
          ))}
          <div className="flex gap-2 pt-2 sm:hidden">
            <Link
              to="/auth"
              search={{ mode: "login" }}
              onClick={() => setOpen(false)}
              className="flex-1 text-center px-4 py-2 rounded-xl border border-white/10 text-sm"
            >
              Login
            </Link>
            <Link
              to="/auth"
              search={{ mode: "signup" }}
              onClick={() => setOpen(false)}
              className="flex-1 text-center px-4 py-2 rounded-xl btn-primary-glow text-sm font-semibold"
            >
              Sign Up
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
