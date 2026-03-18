/*
 * Design: "Warm Precision" — Global Navigation
 * This IS StartupAnthology.com. Horizon is the flagship product.
 * Brand: Startup Anthology. Gold #bb935b, Black #1a1a1a
 */
import { useState, useRef, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import {
  Menu,
  X,
  ChevronDown,
  BookOpen,
  FileText,
  Newspaper,
  Layers,
  Sparkles,
} from "lucide-react";
import { BRAND, LOGIN_URL, SIGNUP_URL } from "@/lib/constants";

const MAIN_LINKS = [
  { href: "/", label: "Home" },
  { href: "/features", label: "Features" },
  { href: "/pricing", label: "Pricing" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

const RESOURCES_DROPDOWN = [
  {
    href: "/resources",
    label: "All Resources",
    Icon: Layers,
    desc: "Tools, reports, and guides",
  },
  {
    href: "/guides",
    label: "Guides",
    Icon: BookOpen,
    desc: "Step-by-step modeling guides",
  },
  {
    href: "/blog",
    label: "Blog",
    Icon: Newspaper,
    desc: "Articles and insights",
  },
  {
    href: "/methodology",
    label: "Methodology",
    Icon: FileText,
    desc: "Our financial modeling approach",
  },
  {
    href: "/whats-new",
    label: "What's New",
    Icon: Sparkles,
    desc: "Latest updates and releases",
  },
];

export default function Nav() {
  const [open, setOpen] = useState(false);
  const [resourcesOpen, setResourcesOpen] = useState(false);
  const [location] = useLocation();
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setResourcesOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const isResourcesActive = [
    "/resources",
    "/guides",
    "/blog",
    "/methodology",
  ].includes(location);

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-border/50">
      <nav className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link
          href="/"
          className="flex items-center gap-2.5 no-underline shrink-0"
        >
          <img
            src={BRAND.logoHorizontalLight}
            alt="Startup Anthology"
            className="h-12 object-contain"
            width="240"
            height="96"
          />
        </Link>

        {/* Desktop nav */}
        <div className="hidden lg:flex items-center gap-7">
          {MAIN_LINKS.map(link => (
            <Link
              key={link.href}
              href={link.href}
              className={`text-sm font-medium transition-colors no-underline ${
                location === link.href
                  ? "text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {link.label}
            </Link>
          ))}

          {/* Resources dropdown */}
          <div className="relative" ref={dropdownRef}>
            <button
              onClick={() => setResourcesOpen(!resourcesOpen)}
              className={`flex items-center gap-1 text-sm font-medium transition-colors ${
                isResourcesActive
                  ? "text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Resources
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform duration-200 ${resourcesOpen ? "rotate-180" : ""}`}
              />
            </button>

            {resourcesOpen && (
              <div className="absolute top-full right-0 mt-2 w-64 bg-card border border-border rounded-xl shadow-lg py-2 z-50">
                {RESOURCES_DROPDOWN.map(({ href, label, Icon, desc }) => (
                  <Link
                    key={href}
                    href={href}
                    onClick={() => setResourcesOpen(false)}
                    className={`flex items-start gap-3 px-4 py-3 no-underline transition-colors hover:bg-secondary/50 ${
                      location === href ? "bg-secondary/30" : ""
                    }`}
                  >
                    <div
                      className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5"
                      style={{ backgroundColor: `${BRAND.gold}18` }}
                    >
                      <Icon className="h-4 w-4" style={{ color: BRAND.gold }} />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-foreground">
                        {label}
                      </p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {desc}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Desktop CTA */}
        <div className="hidden lg:flex items-center gap-3">
          <a href={LOGIN_URL} className="no-underline">
            <Button variant="ghost" size="sm" className="text-muted-foreground">
              Log In
            </Button>
          </a>
          <a href={SIGNUP_URL("beta")} className="no-underline">
            <Button
              size="sm"
              className="text-white"
              style={{ backgroundColor: BRAND.gold }}
            >
              Join Beta
            </Button>
          </a>
        </div>

        {/* Mobile toggle */}
        <button
          className="lg:hidden p-2 text-foreground"
          onClick={() => setOpen(!open)}
          aria-label="Toggle menu"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </nav>

      {/* Mobile menu */}
      {open && (
        <div className="lg:hidden bg-background border-b border-border px-4 pb-4">
          <div className="flex flex-col gap-1">
            {MAIN_LINKS.map(link => (
              <Link
                key={link.href}
                href={link.href}
                className={`text-sm font-medium py-2 no-underline ${
                  location === link.href
                    ? "text-foreground"
                    : "text-muted-foreground"
                }`}
                onClick={() => setOpen(false)}
              >
                {link.label}
              </Link>
            ))}

            {/* Mobile Resources section */}
            <div className="pt-1 border-t border-border/50 mt-1">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider py-2">
                Resources
              </p>
              {RESOURCES_DROPDOWN.map(({ href, label }) => (
                <Link
                  key={href}
                  href={href}
                  className={`text-sm font-medium py-2 no-underline block ${
                    location === href
                      ? "text-foreground"
                      : "text-muted-foreground"
                  }`}
                  onClick={() => setOpen(false)}
                >
                  {label}
                </Link>
              ))}
            </div>

            <div className="flex gap-2 pt-3">
              <a href={LOGIN_URL} className="no-underline flex-1">
                <Button variant="outline" size="sm" className="w-full">
                  Log In
                </Button>
              </a>
              <a href={SIGNUP_URL("beta")} className="no-underline flex-1">
                <Button
                  size="sm"
                  className="w-full text-white"
                  style={{ backgroundColor: BRAND.gold }}
                >
                  Join Beta
                </Button>
              </a>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
