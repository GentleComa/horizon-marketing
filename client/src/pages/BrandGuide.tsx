/*
 * Brand Guide — internal reference for Startup Anthology / Horizon brand.
 * Static page, no tRPC calls. noindex, nofollow.
 */
import { Helmet } from "react-helmet-async";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import { BRAND } from "@/lib/constants";

// ---------------------------------------------------------------------------
// Reusable section wrapper
// ---------------------------------------------------------------------------
function Section({
  id,
  eyebrow,
  heading,
  children,
}: {
  id: string;
  eyebrow: string;
  heading: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="py-16 border-b border-border last:border-b-0">
      <div className="max-w-5xl mx-auto px-4">
        <p
          className="text-xs font-semibold uppercase tracking-widest mb-2"
          style={{ color: BRAND.gold }}
        >
          {eyebrow}
        </p>
        <h2 className="text-2xl font-bold mb-8">{heading}</h2>
        {children}
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Color swatch
// ---------------------------------------------------------------------------
interface SwatchProps {
  name: string;
  hex: string;
  oklch: string;
  role: string;
  textColor?: string;
}

function Swatch({
  name,
  hex,
  oklch,
  role,
  textColor = BRAND.black,
}: SwatchProps) {
  return (
    <div className="rounded-xl border border-border/60 overflow-hidden">
      <div
        className="h-20 w-full"
        style={{ backgroundColor: hex }}
        aria-label={`${name} color swatch`}
      />
      <div className="p-4 bg-card">
        <p className="font-semibold text-sm mb-1">{name}</p>
        <p className="text-xs text-muted-foreground font-mono">{hex}</p>
        <p className="text-xs text-muted-foreground font-mono">{oklch}</p>
        <p className="text-xs text-muted-foreground mt-2">{role}</p>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Color palette data
// ---------------------------------------------------------------------------
const COLORS: SwatchProps[] = [
  {
    name: "SA Gold",
    hex: "#bb935b",
    oklch: "oklch(0.65 0.1 85)",
    role: "Primary accent, CTAs, highlights, icon tints",
  },
  {
    name: "SA Black",
    hex: "#1a1a1a",
    oklch: "oklch(0.15 0.01 0)",
    role: "Primary text, footer background",
    textColor: "#ffffff",
  },
  {
    name: "White",
    hex: "#ffffff",
    oklch: "oklch(1 0 0)",
    role: "Page background",
  },
  {
    name: "Secondary",
    hex: "#f5f5f5",
    oklch: "oklch(0.97 0.005 0)",
    role: "Alternate section backgrounds",
  },
  {
    name: "Muted Text",
    hex: "#6b6b6b",
    oklch: "oklch(0.45 0.01 0)",
    role: "Body copy, captions",
    textColor: "#ffffff",
  },
  {
    name: "Border",
    hex: "#e5e5e5",
    oklch: "oklch(0.92 0.005 0)",
    role: "Card borders, dividers",
  },
];

// ---------------------------------------------------------------------------
// Type specimen
// ---------------------------------------------------------------------------
interface TypeSpecimenProps {
  fontName: string;
  weight: string;
  cssVar: string;
  useCase: string;
  sample: string;
  classes: string;
}

function TypeSpecimen({
  fontName,
  weight,
  cssVar,
  useCase,
  sample,
  classes,
}: TypeSpecimenProps) {
  return (
    <div className="p-6 rounded-xl border border-border/60 bg-card">
      <div className="flex flex-wrap gap-x-6 gap-y-1 mb-4 text-xs text-muted-foreground">
        <span>
          <span className="font-semibold text-foreground">{fontName}</span>{" "}
          {weight}
        </span>
        <span className="font-mono">{cssVar}</span>
        <span>{useCase}</span>
      </div>
      <p className={classes}>{sample}</p>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Do / Don't pair
// ---------------------------------------------------------------------------
function DoDont({ doText, dontText }: { doText: string; dontText: string }) {
  return (
    <div className="grid sm:grid-cols-2 gap-4">
      <div
        className="p-4 rounded-xl border border-border/60 bg-card"
        style={{ borderLeftWidth: "4px", borderLeftColor: BRAND.gold }}
      >
        <p
          className="text-xs font-semibold uppercase tracking-widest mb-2"
          style={{ color: BRAND.gold }}
        >
          Do
        </p>
        <p className="text-sm leading-relaxed">{doText}</p>
      </div>
      <div
        className="p-4 rounded-xl border border-border/60 bg-card"
        style={{ borderLeftWidth: "4px", borderLeftColor: "var(--border)" }}
      >
        <p className="text-xs font-semibold uppercase tracking-widest mb-2 text-muted-foreground">
          Don't
        </p>
        <p className="text-sm leading-relaxed text-muted-foreground">
          {dontText}
        </p>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Anchor quick-links data
// ---------------------------------------------------------------------------
const SECTIONS = [
  { id: "brand-identity", label: "Brand Identity" },
  { id: "logo", label: "Logo" },
  { id: "colors", label: "Colors" },
  { id: "typography", label: "Typography" },
  { id: "voice", label: "Voice & Tone" },
  { id: "messaging", label: "Messaging" },
];

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------
export default function BrandGuide() {
  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>Brand Guide — Startup Anthology</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>
      <Nav />
      <main className="pt-16">
        {/* Hero */}
        <div className="py-16 border-b border-border">
          <div className="max-w-5xl mx-auto px-4">
            <p
              className="text-xs font-semibold uppercase tracking-widest mb-2"
              style={{ color: BRAND.gold }}
            >
              Startup Anthology
            </p>
            <h1 className="text-4xl font-black tracking-tight mb-4">
              Brand Guide
            </h1>
            <p className="text-muted-foreground max-w-2xl leading-relaxed mb-8">
              Reference for freelancers, partners, and the internal team. Covers
              brand identity, logo usage, color palette, typography, voice, and
              messaging standards for Startup Anthology and Horizon.
            </p>
            {/* Anchor quick-links */}
            <div className="flex flex-wrap gap-2">
              {SECTIONS.map(({ id, label }) => (
                <a
                  key={id}
                  href={`#${id}`}
                  className="px-3 py-1.5 text-xs font-semibold rounded-full border border-border/60 hover:border-border transition-colors"
                >
                  {label}
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* ----------------------------------------------------------------- */}
        {/* Section 1: Brand Identity                                          */}
        {/* ----------------------------------------------------------------- */}
        <Section id="brand-identity" eyebrow="01" heading="Brand Identity">
          <div className="grid sm:grid-cols-2 gap-6 mb-8">
            {/* Startup Anthology card */}
            <div className="p-6 rounded-xl border border-border/60 bg-card">
              <p className="text-xs font-semibold uppercase tracking-widest mb-3 text-muted-foreground">
                The Company
              </p>
              <h3 className="text-xl font-bold mb-2">Startup Anthology</h3>
              <p className="text-sm text-muted-foreground leading-relaxed mb-4">
                The LLC. Builds tools and resources for small business owners.
              </p>
              <p
                className="text-sm italic font-medium"
                style={{ color: BRAND.gold }}
              >
                "Educate. Equip. Elevate."
              </p>
            </div>

            {/* Horizon card */}
            <div className="p-6 rounded-xl border border-border/60 bg-card">
              <p className="text-xs font-semibold uppercase tracking-widest mb-3 text-muted-foreground">
                The Product
              </p>
              <h3 className="text-xl font-bold mb-2">Horizon</h3>
              <p className="text-sm text-muted-foreground leading-relaxed mb-4">
                The flagship product. Financial modeling platform.
              </p>
              <p className="text-sm font-medium" style={{ color: BRAND.gold }}>
                Horizon by Startup Anthology
              </p>
            </div>
          </div>

          {/* Note block */}
          <div className="p-6 rounded-xl border border-border/60 bg-secondary/30 space-y-4 text-sm">
            <div>
              <p
                className="text-xs font-semibold uppercase tracking-widest mb-1"
                style={{ color: BRAND.gold }}
              >
                Horizon by Startup Anthology
              </p>
              <p className="text-muted-foreground leading-relaxed">
                The correct relationship framing: "Startup Anthology builds
                Horizon." Use "Horizon by Startup Anthology" as an eyebrow or
                attribution line — never as a combined product name.
              </p>
            </div>
            <div>
              <p className="font-semibold mb-1">Page title pattern</p>
              <p className="text-muted-foreground font-mono text-xs">
                Horizon — [tagline] | Startup Anthology
              </p>
            </div>
            <div>
              <p
                className="font-semibold mb-1"
                style={{ color: "var(--destructive)" }}
              >
                Never
              </p>
              <ul className="text-muted-foreground space-y-1 list-disc list-inside">
                <li>"Startup Anthology Horizon" — inverts the hierarchy</li>
                <li>
                  Treating Startup Anthology and Horizon as interchangeable
                  names
                </li>
              </ul>
            </div>
          </div>
        </Section>

        {/* ----------------------------------------------------------------- */}
        {/* Section 2: Logo                                                    */}
        {/* ----------------------------------------------------------------- */}
        <Section id="logo" eyebrow="02" heading="Logo">
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            {/* Horizontal Light */}
            <div className="rounded-xl border border-border/60 overflow-hidden">
              <div className="h-28 flex items-center justify-center bg-white p-4">
                <img
                  src={BRAND.logoHorizontalLight}
                  alt="Horizontal Light logo"
                  className="max-h-16 object-contain"
                />
              </div>
              <div className="p-4 bg-card">
                <p className="font-semibold text-sm mb-1">Horizontal Light</p>
                <p className="text-xs text-muted-foreground">
                  Primary — on white/light backgrounds (Nav)
                </p>
              </div>
            </div>

            {/* Horizontal Dark */}
            <div className="rounded-xl border border-border/60 overflow-hidden">
              <div
                className="h-28 flex items-center justify-center p-4"
                style={{ backgroundColor: BRAND.black }}
              >
                <img
                  src={BRAND.logoHorizontalDark}
                  alt="Horizontal Dark logo"
                  className="max-h-16 object-contain"
                />
              </div>
              <div className="p-4 bg-card">
                <p className="font-semibold text-sm mb-1">Horizontal Dark</p>
                <p className="text-xs text-muted-foreground">
                  On dark/black backgrounds (Footer)
                </p>
              </div>
            </div>

            {/* Horizontal Black */}
            <div className="rounded-xl border border-border/60 overflow-hidden">
              <div className="h-28 flex items-center justify-center bg-white p-4">
                <img
                  src={BRAND.logoHorizontalBlack}
                  alt="Horizontal Black logo"
                  className="max-h-16 object-contain"
                />
              </div>
              <div className="p-4 bg-card">
                <p className="font-semibold text-sm mb-1">Horizontal Black</p>
                <p className="text-xs text-muted-foreground">
                  Print, grayscale, 1-color reproduction
                </p>
              </div>
            </div>

            {/* Horizontal White */}
            <div className="rounded-xl border border-border/60 overflow-hidden">
              <div
                className="h-28 flex items-center justify-center p-4"
                style={{ backgroundColor: BRAND.gold }}
              >
                <img
                  src={BRAND.logoHorizontalWhite}
                  alt="Horizontal White logo"
                  className="max-h-16 object-contain"
                />
              </div>
              <div className="p-4 bg-card">
                <p className="font-semibold text-sm mb-1">Horizontal White</p>
                <p className="text-xs text-muted-foreground">
                  Reversed — on gold or saturated backgrounds
                </p>
              </div>
            </div>

            {/* Square / Icon */}
            <div className="rounded-xl border border-border/60 overflow-hidden">
              <div className="h-28 flex items-center justify-center bg-white p-4">
                <img
                  src={BRAND.logoSquare}
                  alt="Square icon logo"
                  className="max-h-16 object-contain"
                />
              </div>
              <div className="p-4 bg-card">
                <p className="font-semibold text-sm mb-1">Square / Icon</p>
                <p className="text-xs text-muted-foreground">
                  Avatars, favicons, small-space lockups, social media
                </p>
              </div>
            </div>
          </div>

          {/* Sizing note */}
          <div className="p-6 rounded-xl border border-border/60 bg-secondary/30 space-y-3 text-sm">
            <div>
              <p className="font-semibold mb-1">Sizing guidelines</p>
              <ul className="text-muted-foreground space-y-1 list-disc list-inside">
                <li>Nav — 48 px height</li>
                <li>Footer — 32 px height</li>
                <li>Standalone / hero — 64 px minimum height</li>
              </ul>
            </div>
            <div>
              <p
                className="font-semibold mb-1"
                style={{ color: "var(--destructive)" }}
              >
                Never
              </p>
              <ul className="text-muted-foreground space-y-1 list-disc list-inside">
                <li>Stretch or skew the logo</li>
                <li>Recolor or apply filters</li>
                <li>Add drop shadows or glows</li>
              </ul>
            </div>
          </div>
        </Section>

        {/* ----------------------------------------------------------------- */}
        {/* Section 3: Colors                                                  */}
        {/* ----------------------------------------------------------------- */}
        <Section id="colors" eyebrow="03" heading="Color Palette">
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            {COLORS.map(c => (
              <Swatch key={c.hex} {...c} />
            ))}
          </div>

          {/* Color roles + note */}
          <div className="p-6 rounded-xl border border-border/60 bg-secondary/30 space-y-4 text-sm">
            <div>
              <p className="font-semibold mb-2">Color roles</p>
              <ul className="text-muted-foreground space-y-1 list-disc list-inside">
                {COLORS.map(c => (
                  <li key={c.hex}>
                    <span className="font-medium text-foreground">
                      {c.name}
                    </span>{" "}
                    — {c.role}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="font-semibold mb-1">Usage note</p>
              <p className="text-muted-foreground leading-relaxed">
                Always reference gold via the{" "}
                <code className="font-mono text-xs bg-card px-1.5 py-0.5 rounded">
                  BRAND.gold
                </code>{" "}
                constant. For tints, append a two-digit hex opacity suffix
                (e.g.,{" "}
                <code className="font-mono text-xs bg-card px-1.5 py-0.5 rounded">
                  {BRAND.gold}15
                </code>{" "}
                for 8% opacity).
              </p>
            </div>
          </div>
        </Section>

        {/* ----------------------------------------------------------------- */}
        {/* Section 4: Typography                                              */}
        {/* ----------------------------------------------------------------- */}
        <Section id="typography" eyebrow="04" heading="Typography">
          <div className="space-y-4 mb-8">
            <TypeSpecimen
              fontName="Lato 900"
              weight="Black"
              cssVar="--font-title"
              useCase="H1 / hero"
              sample="Financial Modeling"
              classes="text-4xl font-black tracking-tight"
            />
            <TypeSpecimen
              fontName="League Spartan 700"
              weight="Bold"
              cssVar="--font-heading"
              useCase="H2 / H3"
              sample="Section Heading"
              classes="text-3xl font-bold"
            />
            <TypeSpecimen
              fontName="Montserrat 400"
              weight="Regular"
              cssVar="--font-body"
              useCase="Body copy"
              sample="Describe your business in plain language — Horizon builds the financial model."
              classes="text-base leading-relaxed"
            />
            <TypeSpecimen
              fontName="Montserrat 600"
              weight="SemiBold"
              cssVar="--font-caption"
              useCase="Labels / captions"
              sample="HORIZON BY STARTUP ANTHOLOGY"
              classes="text-xs font-semibold uppercase tracking-widest"
            />
          </div>

          <div className="p-4 rounded-xl border border-border/60 bg-secondary/30 text-sm text-muted-foreground">
            <span className="font-semibold text-foreground">Note:</span> HK
            Grotesk is in the Canva brand kit but is{" "}
            <strong>not loaded on the site</strong>. Do not reference it in web
            copy or component styles.
          </div>
        </Section>

        {/* ----------------------------------------------------------------- */}
        {/* Section 5: Voice & Tone                                            */}
        {/* ----------------------------------------------------------------- */}
        <Section id="voice" eyebrow="05" heading="Voice & Tone">
          <p className="text-muted-foreground leading-relaxed mb-8 max-w-2xl">
            <strong className="text-foreground">Warm Precision</strong> —
            Scandinavian-influenced digital design. Clean, warm, human. Write
            like a knowledgeable friend, not a product team.
          </p>

          {/* Do / Don't pairs */}
          <div className="space-y-4 mb-10">
            <DoDont
              doText="You need a financial model. Not a finance degree."
              dontText="Our platform leverages AI to optimize financial modeling workflows."
            />
            <DoDont
              doText="Change one number. Everything updates."
              dontText="Real-time recalculation ensures data consistency across all connected modules."
            />
            <DoDont
              doText="Stop guessing. Start modeling."
              dontText="Empower your decision-making through data-driven financial insights."
            />
          </div>

          {/* Principle cards */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              {
                title: "Direct & plain-spoken",
                desc: "Short sentences. Active verbs. No unnecessary words.",
              },
              {
                title: "Second person always",
                desc: '"You need a model" not "Users need a model"',
              },
              {
                title: "Problem-empathetic",
                desc: "Acknowledge the frustration before offering the solution",
              },
              {
                title: "Anti-jargon",
                desc: '"No formulas" not "automated formula management"',
              },
              {
                title: "Confident, not aggressive",
                desc: '"Stop guessing." — not exhortations or finger-wagging',
              },
              {
                title: "Practical, not aspirational",
                desc: "Specific outcomes over vague empowerment language",
              },
            ].map(({ title, desc }) => (
              <div
                key={title}
                className="p-5 rounded-xl border border-border/60 bg-card"
              >
                <p
                  className="font-semibold text-sm mb-2"
                  style={{ color: BRAND.gold }}
                >
                  {title}
                </p>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {desc}
                </p>
              </div>
            ))}
          </div>
        </Section>

        {/* ----------------------------------------------------------------- */}
        {/* Section 6: Messaging                                               */}
        {/* ----------------------------------------------------------------- */}
        <Section id="messaging" eyebrow="06" heading="Messaging">
          {/* Core value propositions */}
          <h3 className="text-lg font-semibold mb-4">
            Core Value Propositions
          </h3>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-10">
            {[
              {
                headline: "No spreadsheets. No formulas.",
                body: "Horizon handles every formula, cross-reference, and financial statement linkage automatically.",
              },
              {
                headline: "Describe, don't build.",
                body: "Answer plain-language questions about your business. Horizon builds the model.",
              },
              {
                headline: "No finance expertise required.",
                body: "You need to know your business. We handle the finance.",
              },
              {
                headline: "Real-time updates.",
                body: "Change one assumption. Every metric, chart, and statement updates instantly.",
              },
              {
                headline: "Lender-ready outputs.",
                body: "P&L and cash-flow projections formatted and documented for SBA and lender submission.",
              },
            ].map(({ headline, body }) => (
              <div
                key={headline}
                className="p-5 rounded-xl border border-border/60 bg-card"
              >
                <p className="font-semibold text-sm mb-2">{headline}</p>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {body}
                </p>
              </div>
            ))}
          </div>

          {/* CTA conventions */}
          <h3 className="text-lg font-semibold mb-4">CTA Conventions</h3>
          <div className="space-y-3 mb-10">
            {[
              {
                label: "Primary CTA",
                desc: 'Gold background, white text, ArrowRight icon — "Join Beta", "Get Started — Free/Pro/Premium", "Create Your Forecast"',
              },
              {
                label: "Secondary CTA",
                desc: 'Outline variant — "See Live Demo", "Explore All Features", "View Pricing"',
              },
              {
                label: "Trust signals",
                desc: '"Beta open now · Free plan available" + "No credit card required"',
              },
            ].map(({ label, desc }) => (
              <div
                key={label}
                className="flex gap-4 p-4 rounded-xl border border-border/60 bg-card text-sm"
              >
                <span
                  className="font-semibold shrink-0 w-32"
                  style={{ color: BRAND.gold }}
                >
                  {label}
                </span>
                <span className="text-muted-foreground leading-relaxed">
                  {desc}
                </span>
              </div>
            ))}
          </div>

          {/* Terminology glossary */}
          <h3 className="text-lg font-semibold mb-4">Terminology Glossary</h3>
          <div className="rounded-xl border border-border/60 overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border/60 bg-secondary/50">
                  <th className="text-left px-4 py-3 font-semibold w-1/3">
                    Term
                  </th>
                  <th className="text-left px-4 py-3 font-semibold">
                    Definition &amp; usage notes
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {[
                  {
                    term: "Forecaster Pro",
                    def: "23-tool AI agent, Premium plan. Always capitalized. 'Forecaster Pro' not 'forecaster pro'.",
                  },
                  {
                    term: "Health Score",
                    def: "AI-generated 1–100 score. Premium only.",
                  },
                  {
                    term: "Smart defaults",
                    def: "Pre-populated industry values loaded on business type selection.",
                  },
                  {
                    term: "Scenario snapshots",
                    def: "Saved, named scenario states.",
                  },
                  {
                    term: "What-If simulations",
                    def: "Interactive sliders for real-time testing. Distinct from preset Optimistic/Base/Pessimistic scenarios.",
                  },
                  {
                    term: "Revenue drivers",
                    def: "How a business earns money. Not 'revenue inputs' or 'revenue templates'.",
                  },
                  {
                    term: "Business types",
                    def: "11 pre-built model categories. Not 'verticals' or 'templates'.",
                  },
                ].map(({ term, def }) => (
                  <tr key={term} className="bg-card">
                    <td className="px-4 py-3 font-medium">{term}</td>
                    <td className="px-4 py-3 text-muted-foreground leading-relaxed">
                      {def}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Section>
      </main>
      <Footer />
    </div>
  );
}
