/*
 * Design: "Warm Precision" — Footer
 * This IS StartupAnthology.com. Horizon is the flagship product.
 * Brand: Startup Anthology. Gold #bb935b, Black #1a1a1a
 */
import { Link } from "wouter";
import { BRAND, HORIZON_URL } from "@/lib/constants";

export default function Footer() {
  return (
    <footer className="border-t border-border bg-[#1a1a1a] text-white/80">
      <div className="max-w-6xl mx-auto px-4 py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="md:col-span-1">
            <Link href="/" className="flex items-center gap-2.5 no-underline mb-4">
              <img
                src={BRAND.logoSquare}
                alt="Startup Anthology"
                className="h-10 w-10 object-contain brightness-0 invert"
              />
              <span className="font-serif text-xl text-white tracking-tight">Startup Anthology</span>
            </Link>
            <p className="text-sm text-white/60 leading-relaxed">
              Educating, equipping, and elevating startup founders with the tools and knowledge they need to succeed.
            </p>
            <p className="text-xs mt-3 italic" style={{ color: BRAND.gold }}>
              Educate. Equip. Elevate.
            </p>
          </div>

          {/* Horizon (Product) */}
          <div>
            <h4 className="font-sans text-sm font-semibold text-white mb-4 tracking-wide uppercase">Horizon</h4>
            <ul className="space-y-2.5">
              <li><Link href="/features" className="text-sm text-white/60 hover:text-white transition-colors no-underline">Features</Link></li>
              <li><Link href="/pricing" className="text-sm text-white/60 hover:text-white transition-colors no-underline">Pricing</Link></li>
              <li><a href={`${HORIZON_URL}/demo`} className="text-sm text-white/60 hover:text-white transition-colors no-underline">Live Demo</a></li>
              <li><a href={`${HORIZON_URL}/help`} className="text-sm text-white/60 hover:text-white transition-colors no-underline">Help Center</a></li>
            </ul>
          </div>

          {/* Company */}
          <div>
            <h4 className="font-sans text-sm font-semibold text-white mb-4 tracking-wide uppercase">Company</h4>
            <ul className="space-y-2.5">
              <li><Link href="/about" className="text-sm text-white/60 hover:text-white transition-colors no-underline">About</Link></li>
              <li><Link href="/resources" className="text-sm text-white/60 hover:text-white transition-colors no-underline">Resources</Link></li>
              <li><Link href="/blog" className="text-sm text-white/60 hover:text-white transition-colors no-underline">Blog</Link></li>
              <li><Link href="/contact" className="text-sm text-white/60 hover:text-white transition-colors no-underline">Contact</Link></li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h4 className="font-sans text-sm font-semibold text-white mb-4 tracking-wide uppercase">Legal</h4>
            <ul className="space-y-2.5">
              <li><Link href="/legal/privacy-policy" className="text-sm text-white/60 hover:text-white transition-colors no-underline">Privacy Policy</Link></li>
              <li><Link href="/legal/terms-of-service" className="text-sm text-white/60 hover:text-white transition-colors no-underline">Terms of Service</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-white/10">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-xs text-white/40">
              &copy; {new Date().getFullYear()} Startup Anthology, LLC. All rights reserved.
            </p>
            <img
              src={BRAND.logoHorizontalDark}
              alt="Startup Anthology"
              className="h-8 object-contain opacity-40"
            />
          </div>
          <p className="text-xs text-white/30 text-center mt-4 max-w-2xl mx-auto">
            Disclaimer: The forecasts, projections, and analyses provided by Horizon are for informational purposes only and do not constitute financial, investment, or professional advice. Consult qualified professionals before making business decisions.
          </p>
        </div>
      </div>
    </footer>
  );
}
