/*
 * Design: "Warm Precision" — About Page
 * Positioning: The Spreadsheet Trap, Clarity over Complexity, Built for Every Stage.
 * Brand: Startup Anthology. Gold #bb935b
 */
import { Helmet } from "react-helmet-async";
import { useSiteContent } from "@/hooks/useSiteContent";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import { BRAND, IMAGES, SIGNUP_URL } from "@/lib/constants";
import { SITE_URL, SITE_NAME } from "@shared/const";
import {
  ArrowRight,
  Clock,
  Flame,
  TrendingUp,
  Users,
  Instagram,
  Facebook,
  Linkedin,
  Youtube,
} from "lucide-react";

const XIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg {...props} viewBox="0 0 24 24" fill="currentColor">
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
);

export default function About() {
  const content = useSiteContent("about");

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>
          About Startup Anthology — Your Finances Deserve Better Than a
          Spreadsheet
        </title>
        <meta
          name="description"
          content="Startup Anthology builds Horizon — financial modeling software for business owners who need financial clarity without the complexity. Learn why we built it and what drives us."
        />
        <meta
          property="og:title"
          content="About Startup Anthology — The Team Behind Horizon"
        />
        <meta
          property="og:description"
          content="Startup Anthology builds Horizon — financial modeling software for business owners who need financial clarity without the complexity. Learn why we built it and what drives us."
        />
        <meta property="og:image" content={IMAGES.dashboardShowcase} />
        <meta property="og:url" content={`${SITE_URL}/about`} />
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content={SITE_NAME} />
        <link rel="canonical" href={`${SITE_URL}/about`} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:image" content={IMAGES.dashboardShowcase} />
        <meta
          name="twitter:title"
          content="About Startup Anthology — The Team Behind Horizon"
        />
        <meta
          name="twitter:description"
          content="Startup Anthology builds Horizon — financial modeling software for business owners who need financial clarity without the complexity. Learn why we built it and what drives us."
        />
      </Helmet>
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
              <span className="text-2xl text-foreground font-bold tracking-tight">
                Startup Anthology
              </span>
            </div>
            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight mb-6 leading-tight">
              {(() => {
                const h = content["about.hero.headline"] ?? "";
                const commaIdx = h.lastIndexOf(",");
                if (commaIdx === -1) return <>{h}</>;
                return (
                  <>
                    {h.slice(0, commaIdx + 1)}
                    <br />
                    <span style={{ color: BRAND.gold }}>
                      {h.slice(commaIdx + 1).trim()}
                    </span>
                  </>
                );
              })()}
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl leading-relaxed">
              {content["about.hero.subheadline"]}
            </p>
          </div>
        </section>

        {/* The Spreadsheet Trap */}
        <section className="py-20 bg-secondary/30">
          <div className="max-w-4xl mx-auto px-4">
            <p
              className="text-sm font-medium uppercase tracking-wider mb-3"
              style={{ color: BRAND.gold }}
            >
              The Problem
            </p>
            <h2 className="text-3xl font-bold mb-6">The Complexity Trap</h2>
            <p className="text-muted-foreground leading-relaxed mb-4">
              Every business begins the same way: with an idea and a rough plan.
              But as you grow, that plan needs real numbers. The problem is,
              building a financial model has always meant hiring an expert or
              teaching yourself. And suddenly, you're spending more time
              figuring out finance than running your business.
            </p>
            <p className="text-muted-foreground leading-relaxed">
              We lived this pain, and we decided to fix it.
            </p>
          </div>
        </section>

        {/* Clarity over Complexity */}
        <section className="py-20">
          <div className="max-w-4xl mx-auto px-4">
            <p
              className="text-sm font-medium uppercase tracking-wider mb-3"
              style={{ color: BRAND.gold }}
            >
              Our Approach
            </p>
            <h2 className="text-3xl font-bold mb-6">Clarity over Complexity</h2>
            <p className="text-muted-foreground leading-relaxed mb-8">
              Horizon isn't about complex enterprise resource planning. It's
              about the numbers that drive your decisions. We focus on the three
              metrics that actually matter:
            </p>
            <div className="grid gap-6 md:grid-cols-3 mb-8">
              {[
                {
                  Icon: Clock,
                  title: "Runway",
                  question: "How much time do I have?",
                },
                {
                  Icon: Flame,
                  title: "Burn",
                  question: "Is my spending sustainable?",
                },
                {
                  Icon: TrendingUp,
                  title: "Growth",
                  question: "What happens if I make this investment?",
                },
              ].map(({ Icon, title, question }) => (
                <div
                  key={title}
                  className="p-6 rounded-xl border border-border/60 bg-card text-center"
                >
                  <div
                    className="w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4"
                    style={{ backgroundColor: `${BRAND.gold}15` }}
                  >
                    <Icon className="h-6 w-6" style={{ color: BRAND.gold }} />
                  </div>
                  <h3 className="text-lg font-semibold mb-2">{title}</h3>
                  <p className="text-sm text-muted-foreground">{question}</p>
                </div>
              ))}
            </div>
            <p className="text-muted-foreground leading-relaxed">
              We strip away the noise so you can make decisions with confidence,
              not guesses.
            </p>
          </div>
        </section>

        {/* Built for Every Stage */}
        <section className="py-20 bg-secondary/30">
          <div className="max-w-4xl mx-auto px-4">
            <p
              className="text-sm font-medium uppercase tracking-wider mb-3"
              style={{ color: BRAND.gold }}
            >
              For You
            </p>
            <h2 className="text-3xl font-bold mb-6">
              Built for Every Stage of Business
            </h2>
            <p className="text-muted-foreground leading-relaxed mb-4">
              Whether you're launching a side project, managing a growing team,
              or planning your next expansion, Horizon grows with you. We
              support 11 business model types — SaaS, E-Commerce, Professional
              Services, Marketplace, Contractor, Land Development, Real Estate,
              Homestead Development, Equipment Leasing, Insurance Broker, and
              Custom — so your forecast fits how your business actually works.
            </p>
            <p className="text-muted-foreground leading-relaxed">
              We're built for the operators, the planners, and the
              decision-makers who keep the business moving forward.
            </p>
          </div>
        </section>

        {/* Connect With Us */}
        <section className="py-20 border-y border-border/50">
          <div className="max-w-4xl mx-auto px-4">
            <div className="text-center">
              <h2 className="text-3xl font-bold mb-4">Connect With Us</h2>
              <p className="text-muted-foreground max-w-xl mx-auto mb-8 leading-relaxed">
                Follow Startup Anthology on social media for financial tips,
                product updates, and business insights.
              </p>
              <div className="flex justify-center items-center gap-6 flex-wrap">
                {[
                  {
                    href: "https://instagram.com/startupanthology",
                    Icon: Instagram,
                    label: "Instagram",
                  },
                  {
                    href: "https://facebook.com/StartupAntholo",
                    Icon: Facebook,
                    label: "Facebook",
                  },
                  {
                    href: "https://linkedin.com/company/startup-anthology-llc",
                    Icon: Linkedin,
                    label: "LinkedIn",
                  },
                  {
                    href: "https://www.youtube.com/@StartupAnthology",
                    Icon: Youtube,
                    label: "YouTube",
                  },
                ].map(({ href, Icon, label }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex flex-col items-center gap-2 text-muted-foreground hover:text-foreground transition-colors group"
                    aria-label={label}
                  >
                    <div
                      className="w-14 h-14 rounded-full border-2 flex items-center justify-center transition-colors"
                      style={{ borderColor: BRAND.gold }}
                    >
                      <Icon className="h-6 w-6" style={{ color: BRAND.gold }} />
                    </div>
                    <span className="text-xs font-medium">{label}</span>
                  </a>
                ))}
                <a
                  href="https://x.com/StartupAntholo"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex flex-col items-center gap-2 text-muted-foreground hover:text-foreground transition-colors group"
                  aria-label="X (Twitter)"
                >
                  <div
                    className="w-14 h-14 rounded-full border-2 flex items-center justify-center transition-colors"
                    style={{ borderColor: BRAND.gold }}
                  >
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
              Stop guessing. Start modeling.
            </h2>
            <p className="text-lg text-muted-foreground mb-8">
              Get a complete financial forecast in minutes. Free to start, no
              credit card required.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <a href={SIGNUP_URL("beta")}>
                <Button
                  size="lg"
                  className="text-white shadow-lg"
                  style={{ backgroundColor: BRAND.gold }}
                >
                  Create Your Forecast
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
