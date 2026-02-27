/*
 * Design: "Warm Precision" — About Page
 * This IS StartupAnthology.com. Horizon is the flagship product.
 * Brand: Startup Anthology. Gold #bb935b
 */
import { useEffect } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import { BRAND, LOGIN_URL } from "@/lib/constants";
import { ArrowRight, Target, Heart, Compass, Users, Instagram, Facebook, Linkedin, Youtube } from "lucide-react";

const VALUES = [
  {
    Icon: Target,
    title: "Clarity Over Complexity",
    description: "Financial modeling shouldn't require a finance degree. We build tools that make complex financial concepts accessible and actionable for startup employees and founders.",
  },
  {
    Icon: Heart,
    title: "Built for Builders",
    description: "We serve the operators, the visionaries, and the unsung heroes of startups — the people who do the work that makes companies succeed.",
  },
  {
    Icon: Compass,
    title: "Truth in Numbers",
    description: "We believe in honest, data-driven decision making. Our tools help startup teams see their financial reality clearly, not through rose-colored glasses.",
  },
  {
    Icon: Users,
    title: "Accessible by Design",
    description: "From pre-revenue startups to growing businesses, our pricing and features are designed to meet startup teams where they are in their journey.",
  },
];

const XIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg {...props} viewBox="0 0 24 24" fill="currentColor">
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
);

export default function About() {
  useEffect(() => {
    document.title = "About Startup Anthology — Financial Tools for Startup Employees & Founders";
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <Nav />
      <main className="pt-16">

        {/* Hero */}
        <section className="py-24 lg:py-32">
          <div className="max-w-4xl mx-auto px-4">
            <div className="flex items-center gap-3 mb-8">
              <img
                src={BRAND.logoSquare}
                alt="Startup Anthology"
                className="h-12 w-12 object-contain"
              />
              <span className="text-2xl text-foreground font-bold tracking-tight">Startup Anthology</span>
            </div>
            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight mb-6 leading-tight">
              Empowering the<br />
              <span style={{ color: BRAND.gold }}>Unsung Heroes</span> of Startups
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl leading-relaxed">
              Startup Anthology is a company dedicated to educating, equipping, and elevating startup employees and founders. We build tools and resources that give every builder the knowledge and confidence to succeed — regardless of their financial background.
            </p>
          </div>
        </section>

        {/* Mission */}
        <section className="py-20 bg-secondary/30">
          <div className="max-w-4xl mx-auto px-4">
            <div className="grid gap-12 lg:grid-cols-2 items-start">
              <div>
                <p className="text-sm font-medium uppercase tracking-wider mb-3" style={{ color: BRAND.gold }}>Our Mission</p>
                <h2 className="text-3xl font-bold mb-6">Educate. Equip. Elevate.</h2>
                <p className="text-muted-foreground leading-relaxed mb-4">
                  We exist to empower startup employees and founders with the knowledge, tools, and resources they need to build successful companies. Too many talented builders struggle not because their ideas lack merit, but because they lack access to the right financial planning tools.
                </p>
                <p className="text-muted-foreground leading-relaxed">
                  That's why we built Horizon — our flagship financial forecasting platform. Horizon replaces fragile spreadsheets with a purpose-built modeling environment that makes financial planning accessible, maintainable, and genuinely useful for startup teams at every stage.
                </p>
              </div>
              <div className="bg-card rounded-xl p-8 border border-border/60 shadow-sm">
                <img
                  src={BRAND.taglineLight}
                  alt="Startup Anthology — Educate. Equip. Elevate."
                  className="w-full h-auto rounded-lg"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Horizon — Our Flagship Product */}
        <section className="py-20">
          <div className="max-w-4xl mx-auto px-4">
            <p className="text-sm font-medium uppercase tracking-wider mb-3" style={{ color: BRAND.gold }}>Our Flagship Product</p>
            <h2 className="text-3xl font-bold mb-6">Horizon by Startup Anthology</h2>
            <p className="text-muted-foreground leading-relaxed mb-4">
              Horizon is a financial modeling and forecasting platform purpose-built for startup employees, founders, and operators. It supports nine business types — from SaaS and E-Commerce to Contractor/Construction and Real Estate — with tailored revenue drivers, industry-specific KPIs, and smart defaults.
            </p>
            <p className="text-muted-foreground leading-relaxed mb-8">
              We built Horizon because we saw too many startup teams struggling with financial planning. Complex spreadsheets break. Forecasts go stale. Teams can't align on the numbers. Horizon solves these problems by giving startup employees and founders a structured, intelligent environment to model their financial future.
            </p>
            <Link href="/features">
              <Button variant="outline" className="border-border">
                Explore Horizon's Features
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
            <p className="mt-6 text-sm text-muted-foreground">
              Horizon is the first product in the upcoming <span className="font-medium text-foreground">Startup Anthology Suite</span>.
            </p>
          </div>
        </section>

        {/* Values */}
        <section className="py-20 bg-secondary/30">
          <div className="max-w-5xl mx-auto px-4">
            <div className="text-center mb-14">
              <h2 className="text-3xl font-bold mb-4">What We Stand For</h2>
              <p className="text-muted-foreground max-w-xl mx-auto">
                These principles guide every product we build and every decision we make at Startup Anthology.
              </p>
            </div>
            <div className="grid gap-6 sm:grid-cols-2">
              {VALUES.map((v) => (
                <div key={v.title} className="p-6 rounded-xl border border-border/60 bg-card shadow-sm">
                  <div className="w-10 h-10 rounded-lg flex items-center justify-center mb-4" style={{ backgroundColor: `${BRAND.gold}15` }}>
                    <v.Icon className="h-5 w-5" style={{ color: BRAND.gold }} />
                  </div>
                  <h3 className="text-lg font-semibold font-sans mb-2">{v.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{v.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Who We Serve */}
        <section className="py-20">
          <div className="max-w-4xl mx-auto px-4">
            <h2 className="text-3xl font-bold mb-6 text-center">Who We Serve</h2>
            <p className="text-muted-foreground text-center max-w-2xl mx-auto mb-10 leading-relaxed">
              Startup Anthology serves the people who are building the future — regardless of their financial background.
            </p>
            <div className="grid gap-4 sm:grid-cols-2">
              {[
                { title: "Startup Employees", desc: "Early team members with equity who deserve visibility into the company's financial health and the numbers that drive their equity value." },
                { title: "Startup Founders", desc: "First-time and serial founders who need to model growth, plan fundraising, and present financial projections to investors." },
                { title: "Early-Stage Operators", desc: "COOs, heads of finance, and operations leads who manage the day-to-day financial planning for growing companies." },
                { title: "Small Business Owners", desc: "Entrepreneurs across industries — from SaaS to real estate — who need a structured approach to financial forecasting." },
                { title: "Pre-Revenue Builders", desc: "Teams still validating their idea who need to model runway, burn rate, and projected growth before earning their first dollar." },
              ].map((item) => (
                <div key={item.title} className="p-5 rounded-xl border border-border/60 bg-card">
                  <h4 className="font-semibold font-sans mb-2">{item.title}</h4>
                  <p className="text-sm text-muted-foreground leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Connect With Us */}
        <section className="py-20 border-y border-border/50">
          <div className="max-w-4xl mx-auto px-4">
            <div className="text-center">
              <h2 className="text-3xl font-bold mb-4">Connect With Us</h2>
              <p className="text-muted-foreground max-w-xl mx-auto mb-8 leading-relaxed">
                Follow Startup Anthology on social media for startup insights, financial tips, product updates, and community stories.
              </p>
              <div className="flex justify-center items-center gap-6">
                <a href="https://instagram.com/startupanthology" target="_blank" rel="noopener noreferrer" className="flex flex-col items-center gap-2 text-muted-foreground hover:text-foreground transition-colors group" aria-label="Instagram">
                  <div className="w-14 h-14 rounded-full border-2 border-border flex items-center justify-center group-hover:border-foreground transition-colors" style={{ borderColor: BRAND.gold }}>
                    <Instagram className="h-6 w-6" style={{ color: BRAND.gold }} />
                  </div>
                  <span className="text-xs font-medium">Instagram</span>
                </a>
                <a href="https://facebook.com/StartupAntholo" target="_blank" rel="noopener noreferrer" className="flex flex-col items-center gap-2 text-muted-foreground hover:text-foreground transition-colors group" aria-label="Facebook">
                  <div className="w-14 h-14 rounded-full border-2 border-border flex items-center justify-center group-hover:border-foreground transition-colors" style={{ borderColor: BRAND.gold }}>
                    <Facebook className="h-6 w-6" style={{ color: BRAND.gold }} />
                  </div>
                  <span className="text-xs font-medium">Facebook</span>
                </a>
                <a href="https://linkedin.com/company/startup-anthology-llc" target="_blank" rel="noopener noreferrer" className="flex flex-col items-center gap-2 text-muted-foreground hover:text-foreground transition-colors group" aria-label="LinkedIn">
                  <div className="w-14 h-14 rounded-full border-2 border-border flex items-center justify-center group-hover:border-foreground transition-colors" style={{ borderColor: BRAND.gold }}>
                    <Linkedin className="h-6 w-6" style={{ color: BRAND.gold }} />
                  </div>
                  <span className="text-xs font-medium">LinkedIn</span>
                </a>
                <a href="https://www.youtube.com/@StartupAnthology" target="_blank" rel="noopener noreferrer" className="flex flex-col items-center gap-2 text-muted-foreground hover:text-foreground transition-colors group" aria-label="YouTube">
                  <div className="w-14 h-14 rounded-full border-2 border-border flex items-center justify-center group-hover:border-foreground transition-colors" style={{ borderColor: BRAND.gold }}>
                    <Youtube className="h-6 w-6" style={{ color: BRAND.gold }} />
                  </div>
                  <span className="text-xs font-medium">YouTube</span>
                </a>
                <a href="https://x.com/StartupAntholo" target="_blank" rel="noopener noreferrer" className="flex flex-col items-center gap-2 text-muted-foreground hover:text-foreground transition-colors group" aria-label="X (Twitter)">
                  <div className="w-14 h-14 rounded-full border-2 border-border flex items-center justify-center group-hover:border-foreground transition-colors" style={{ borderColor: BRAND.gold }}>
                    <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true" style={{ color: BRAND.gold }}>
                      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                    </svg>
                  </div>
                  <span className="text-xs font-medium">X (Twitter)</span>
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-20 bg-secondary/30">
          <div className="max-w-3xl mx-auto px-4 text-center">
            <h2 className="text-3xl font-bold mb-4">Ready to See Your Future?</h2>
            <p className="text-lg text-muted-foreground mb-8">
              Join the community of startup employees and founders who use Horizon to plan with confidence.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <a href={LOGIN_URL}>
                <Button size="lg" className="text-white shadow-lg" style={{ backgroundColor: BRAND.gold }}>
                  Try Horizon Free
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </a>
              <Link href="/features">
                <Button size="lg" variant="outline" className="border-border">
                  Explore Features
                </Button>
              </Link>
            </div>
            <p className="text-sm text-muted-foreground mt-6">
              Curious about how we build trust through transparency?{" "}
              <Link href="/methodology" className="underline" style={{ color: BRAND.gold }}>
                Read our methodology
              </Link>
            </p>
          </div>
        </section>

      </main>
      <Footer />
    </div>
  );
}
