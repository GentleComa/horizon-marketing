/*
 * Design: "Warm Precision" — About Page
 * Positioning: Who we are, what Horizon does, broader audience.
 * Brand: Startup Anthology. Gold #bb935b
 */
import { useEffect } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import { BRAND, LOGIN_URL } from "@/lib/constants";
import { ArrowRight, Target, Eye, Zap, Users, Instagram, Facebook, Linkedin, Youtube } from "lucide-react";

const VALUES = [
  {
    Icon: Target,
    title: "Clarity Over Complexity",
    description: "Financial modeling shouldn't require a finance degree or a week of spreadsheet work. We build tools that make complex financial concepts accessible and actionable.",
  },
  {
    Icon: Zap,
    title: "Your Time Has Value",
    description: "Every hour spent fixing broken formulas is an hour not spent running your business. Horizon handles the modeling so you can focus on what you're actually good at.",
  },
  {
    Icon: Eye,
    title: "Truth in Numbers",
    description: "We believe in honest, data-driven decision making. Our tools help you see your financial reality clearly — not through rose-colored glasses.",
  },
  {
    Icon: Users,
    title: "Built for Real Businesses",
    description: "From pre-revenue startups to established operators, our pricing and features are designed to meet businesses where they are — not where a finance textbook says they should be.",
  },
];

const XIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg {...props} viewBox="0 0 24 24" fill="currentColor">
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
);

export default function About() {
  useEffect(() => {
    document.title = "About Startup Anthology — Financial Modeling Without the Spreadsheet";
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
              We built Horizon because<br />
              <span style={{ color: BRAND.gold }}>spreadsheets aren't your job.</span>
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl leading-relaxed">
              Startup Anthology is a company dedicated to educating, equipping, and elevating the people who build businesses. Horizon, our flagship product, gives anyone who needs a financial model a better option than building one from scratch in Excel.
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
                  We exist to give business owners, operators, and builders the knowledge, tools, and resources they need to make better financial decisions. Too many people struggle with financial planning not because they lack ability, but because the tools available to them are either too complex, too expensive, or built for someone else.
                </p>
                <p className="text-muted-foreground leading-relaxed">
                  That's why we built Horizon — a financial modeling platform that does the heavy lifting for you. Pick your business type, configure your inputs, and get a complete forecast in minutes. No formulas. No version control. No spreadsheet skills required.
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
              Horizon is a financial modeling and forecasting platform built for anyone who needs to understand their numbers — without spending hours in a spreadsheet. It supports nine business types out of the box, from SaaS and E-Commerce to Contractor/Construction and Real Estate, with tailored revenue drivers, industry-specific KPIs, and smart defaults.
            </p>
            <p className="text-muted-foreground leading-relaxed mb-8">
              We built Horizon because we saw too many business owners and operators struggling with financial planning. Spreadsheets break. Forecasts go stale. The numbers that matter get buried. Horizon solves these problems by giving you a structured, intelligent environment to model your financial future — without needing to be a spreadsheet expert to use it.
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
                These principles guide every product we build and every decision we make.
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
            <h2 className="text-3xl font-bold mb-6 text-center">Who Uses Horizon</h2>
            <p className="text-muted-foreground text-center max-w-2xl mx-auto mb-10 leading-relaxed">
              If you need a financial model and don't want to build one in Excel, Horizon is for you.
            </p>
            <div className="grid gap-4 sm:grid-cols-2">
              {[
                { title: "Business Owners", desc: "Get a clear picture of revenue, expenses, and runway without hiring a CFO or learning Excel." },
                { title: "Founders & Operators", desc: "Model growth, plan fundraising, and answer investor questions with confidence." },
                { title: "Contractors & Builders", desc: "Track job pipeline, costs, and cash flow across multiple projects without a custom spreadsheet." },
                { title: "Real Estate Investors", desc: "Model rental income, vacancy rates, debt service, and property-level returns in one place." },
                { title: "Land Developers", desc: "Forecast lot sales, absorption rates, and development phases with purpose-built inputs." },
                { title: "Pre-Revenue Teams", desc: "Model runway and burn rate before you've earned your first dollar. Know how long you have." },
              ].map((item) => (
                <div key={item.title} className="p-5 rounded-xl border border-border/60 bg-card">
                  <h4 className="font-semibold font-sans mb-2" style={{ color: BRAND.gold }}>{item.title}</h4>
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
                Follow Startup Anthology on social media for financial tips, product updates, and business insights.
              </p>
              <div className="flex justify-center items-center gap-6 flex-wrap">
                {[
                  { href: "https://instagram.com/startupanthology", Icon: Instagram, label: "Instagram" },
                  { href: "https://facebook.com/StartupAntholo", Icon: Facebook, label: "Facebook" },
                  { href: "https://linkedin.com/company/startup-anthology-llc", Icon: Linkedin, label: "LinkedIn" },
                  { href: "https://www.youtube.com/@StartupAnthology", Icon: Youtube, label: "YouTube" },
                ].map(({ href, Icon, label }) => (
                  <a key={label} href={href} target="_blank" rel="noopener noreferrer"
                    className="flex flex-col items-center gap-2 text-muted-foreground hover:text-foreground transition-colors group"
                    aria-label={label}>
                    <div className="w-14 h-14 rounded-full border-2 flex items-center justify-center transition-colors"
                      style={{ borderColor: BRAND.gold }}>
                      <Icon className="h-6 w-6" style={{ color: BRAND.gold }} />
                    </div>
                    <span className="text-xs font-medium">{label}</span>
                  </a>
                ))}
                <a href="https://x.com/StartupAntholo" target="_blank" rel="noopener noreferrer"
                  className="flex flex-col items-center gap-2 text-muted-foreground hover:text-foreground transition-colors group"
                  aria-label="X (Twitter)">
                  <div className="w-14 h-14 rounded-full border-2 flex items-center justify-center transition-colors"
                    style={{ borderColor: BRAND.gold }}>
                    <XIcon className="h-6 w-6" style={{ color: BRAND.gold }} />
                  </div>
                  <span className="text-xs font-medium">X</span>
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-20">
          <div className="max-w-3xl mx-auto px-4 text-center">
            <h2 className="text-3xl font-bold mb-4">
              Stop building spreadsheets. Start modeling.
            </h2>
            <p className="text-lg text-muted-foreground mb-8">
              Get a complete financial forecast in minutes. Free to start, no credit card required.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <a href={LOGIN_URL}>
                <Button size="lg" className="text-white shadow-lg" style={{ backgroundColor: BRAND.gold }}>
                  Start Free Today
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </a>
              <Link href="/features">
                <Button size="lg" variant="outline" className="border-border">
                  Explore Features
                </Button>
              </Link>
            </div>
          </div>
        </section>

      </main>
      <Footer />
    </div>
  );
}
