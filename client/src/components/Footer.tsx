/*
 * Design: "Warm Precision" — Footer
 * This IS StartupAnthology.com. Horizon is the flagship product.
 * Brand: Startup Anthology. Gold #bb935b, Black #1a1a1a
 */
import { Link } from "wouter";
import { BRAND, HORIZON_URL } from "@/lib/constants";
import { Instagram, Facebook, Linkedin, Youtube, Rss } from "lucide-react";

export default function Footer() {
  return (
    <footer className="border-t border-border bg-[#1a1a1a] text-white/80">
      <div className="max-w-6xl mx-auto px-4 py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="md:col-span-1">
            <Link
              href="/"
              className="flex items-center gap-2.5 no-underline mb-4"
            >
              <img
                src={BRAND.logoHorizontalDark}
                alt="Startup Anthology"
                className="h-8 object-contain"
              />
            </Link>
            <p className="text-sm text-white/60 leading-relaxed">
              Startup Anthology builds tools and resources for small business
              owners and operators — the people doing the work of running and
              growing a business.
            </p>
            <p className="text-xs mt-3 italic" style={{ color: BRAND.gold }}>
              Educate. Equip. Elevate.
            </p>
            {/* Social Media Links */}
            <div className="flex items-center gap-3 mt-4">
              <a
                href="https://instagram.com/startupanthology"
                target="_blank"
                rel="noopener noreferrer"
                className="text-white/60 hover:text-white transition-colors"
                aria-label="Instagram"
              >
                <Instagram className="h-5 w-5" />
              </a>
              <a
                href="https://facebook.com/StartupAntholo"
                target="_blank"
                rel="noopener noreferrer"
                className="text-white/60 hover:text-white transition-colors"
                aria-label="Facebook"
              >
                <Facebook className="h-5 w-5" />
              </a>
              <a
                href="https://linkedin.com/company/startup-anthology-llc"
                target="_blank"
                rel="noopener noreferrer"
                className="text-white/60 hover:text-white transition-colors"
                aria-label="LinkedIn"
              >
                <Linkedin className="h-5 w-5" />
              </a>
              <a
                href="https://www.youtube.com/@StartupAnthology"
                target="_blank"
                rel="noopener noreferrer"
                className="text-white/60 hover:text-white transition-colors"
                aria-label="YouTube"
              >
                <Youtube className="h-5 w-5" />
              </a>
              <a
                href="https://x.com/StartupAntholo"
                target="_blank"
                rel="noopener noreferrer"
                className="text-white/60 hover:text-white transition-colors"
                aria-label="X (Twitter)"
              >
                <svg
                  className="h-5 w-5"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>
            </div>
          </div>

          {/* Horizon (Product) */}
          <div>
            <h4 className="font-sans text-sm font-semibold text-white mb-4 tracking-wide uppercase">
              Horizon
            </h4>
            <ul className="space-y-2.5">
              <li>
                <Link
                  href="/features"
                  className="text-sm text-white/60 hover:text-white transition-colors no-underline"
                >
                  Features
                </Link>
              </li>
              <li>
                <Link
                  href="/pricing"
                  className="text-sm text-white/60 hover:text-white transition-colors no-underline"
                >
                  Pricing
                </Link>
              </li>
              <li>
                <Link
                  href="/demo"
                  className="text-sm text-white/60 hover:text-white transition-colors no-underline"
                >
                  Live Demo
                </Link>
              </li>
              <li>
                <a
                  href={`${HORIZON_URL}/help`}
                  className="text-sm text-white/60 hover:text-white transition-colors no-underline"
                >
                  Help Center
                </a>
              </li>
            </ul>
          </div>

          {/* Company */}
          <div>
            <h4 className="font-sans text-sm font-semibold text-white mb-4 tracking-wide uppercase">
              Company
            </h4>
            <ul className="space-y-2.5">
              <li>
                <Link
                  href="/about"
                  className="text-sm text-white/60 hover:text-white transition-colors no-underline"
                >
                  About
                </Link>
              </li>
              <li>
                <Link
                  href="/resources"
                  className="text-sm text-white/60 hover:text-white transition-colors no-underline"
                >
                  Resources
                </Link>
              </li>
              <li className="flex items-center gap-2">
                <Link
                  href="/blog"
                  className="text-sm text-white/60 hover:text-white transition-colors no-underline"
                >
                  Blog
                </Link>
                <a
                  href="/api/feed.xml"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="RSS Feed"
                  title="Subscribe via RSS"
                  className="text-white/40 hover:text-white transition-colors"
                >
                  <Rss className="h-3.5 w-3.5" style={{ color: "inherit" }} />
                </a>
              </li>
              <li>
                <Link
                  href="/whats-new"
                  className="text-sm text-white/60 hover:text-white transition-colors no-underline"
                >
                  What's New
                </Link>
              </li>
              <li>
                <Link
                  href="/contact"
                  className="text-sm text-white/60 hover:text-white transition-colors no-underline"
                >
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h4 className="font-sans text-sm font-semibold text-white mb-4 tracking-wide uppercase">
              Legal
            </h4>
            <ul className="space-y-2.5">
              <li>
                <Link
                  href="/legal/privacy-policy"
                  className="text-sm text-white/60 hover:text-white transition-colors no-underline"
                >
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link
                  href="/legal/terms-of-service"
                  className="text-sm text-white/60 hover:text-white transition-colors no-underline"
                >
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link
                  href="/admin"
                  className="text-sm text-white/40 hover:text-white transition-colors no-underline"
                >
                  Admin
                </Link>
              </li>
              <li>
                <Link
                  href="/brand"
                  className="text-sm text-white/40 hover:text-white transition-colors no-underline"
                >
                  Brand Guide
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-white/10">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-xs text-white/40">
              &copy; {new Date().getFullYear()} Startup Anthology, LLC. All
              rights reserved.
            </p>
            <img
              src={BRAND.taglineDark}
              alt="Educate. Equip. Elevate."
              className="h-6 object-contain opacity-50"
            />
          </div>
          <p className="text-xs text-white/30 text-center mt-4 max-w-2xl mx-auto">
            Disclaimer: The forecasts, projections, and analyses provided by
            Horizon are for informational purposes only and do not constitute
            financial, investment, or professional advice. Consult qualified
            professionals before making business decisions.
          </p>
        </div>
      </div>
    </footer>
  );
}
