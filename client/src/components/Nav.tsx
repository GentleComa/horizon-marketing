/*
 * Design: "Warm Precision" — Global Navigation
 * This IS StartupAnthology.com. Horizon is the flagship product.
 * Brand: Startup Anthology. Gold #bb935b, Black #1a1a1a
 */
import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Menu, X } from "lucide-react";
import { BRAND, LOGIN_URL } from "@/lib/constants";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/features", label: "Features" },
  { href: "/pricing", label: "Pricing" },
  { href: "/methodology", label: "Methodology" },
  { href: "/about", label: "About" },
  { href: "/resources", label: "Resources" },
  { href: "/contact", label: "Contact" },
];

export default function Nav() {
  const [open, setOpen] = useState(false);
  const [location] = useLocation();

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-border/50">
      <nav className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        {/* Logo — Startup Anthology (theme-aware: black on light, white on dark) */}
        <Link href="/" className="flex items-center gap-2.5 no-underline shrink-0">
          <img
            src="https://files.manuscdn.com/user_upload_by_module/session_file/310519663348395478/OPThZVaElscXCrel.webp"
            alt="Startup Anthology"
            className="h-12 object-contain dark:hidden"
            width="240"
            height="96"
          />
          <img
            src="https://files.manuscdn.com/user_upload_by_module/session_file/310519663348395478/OPThZVaElscXCrel.webp"
            alt="Startup Anthology"
            className="h-12 object-contain hidden dark:block"
            width="240"
            height="96"
          />
        </Link>

        {/* Desktop nav */}
        <div className="hidden lg:flex items-center gap-7">
          {NAV_LINKS.map((link) => (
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
        </div>

        {/* Desktop CTA — links to Horizon app */}
        <div className="hidden lg:flex items-center gap-3">
          <a href={LOGIN_URL} className="no-underline">
            <Button variant="ghost" size="sm" className="text-muted-foreground">
              Log In
            </Button>
          </a>
          <a href={LOGIN_URL} className="no-underline">
            <Button size="sm" className="text-white" style={{ backgroundColor: BRAND.gold }}>
              Try Horizon Free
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
          <div className="flex flex-col gap-3">
            {NAV_LINKS.map((link) => (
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
            <div className="flex gap-2 pt-2">
              <a href={LOGIN_URL} className="no-underline flex-1">
                <Button variant="outline" size="sm" className="w-full">
                  Log In
                </Button>
              </a>
              <a href={LOGIN_URL} className="no-underline flex-1">
                <Button size="sm" className="w-full text-white" style={{ backgroundColor: BRAND.gold }}>
                  Try Horizon Free
                </Button>
              </a>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
