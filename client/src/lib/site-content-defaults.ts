export type ContentBlock = {
  label: string;
  section: string;
  defaultValue: string;
};

export const SITE_CONTENT_DEFAULTS: Record<string, ContentBlock> = {
  "home.hero.headline": {
    label: "Hero Headline",
    section: "hero",
    defaultValue: "Financial Modeling, without the spreadsheets.",
  },
  "home.hero.subheadline": {
    label: "Hero Subheadline",
    section: "hero",
    defaultValue: "Describe Your Business. Horizon Builds the Model.",
  },
  "home.hero.body": {
    label: "Hero Body Text",
    section: "hero",
    defaultValue:
      "Horizon is the financial modeling tool for people who'd rather run their business than wrestle with formulas.",
  },
  "home.hero.cta_primary": {
    label: "Primary CTA Label",
    section: "hero",
    defaultValue: "Join Beta",
  },
  "home.hero.cta_secondary": {
    label: "Secondary CTA Label",
    section: "hero",
    defaultValue: "See Live Demo",
  },
  "home.hero.trust_signal": {
    label: "Trust Signal Text",
    section: "hero",
    defaultValue: "Beta open now · Free plan available",
  },
  "about.hero.headline": {
    label: "Page Headline",
    section: "hero",
    defaultValue: "Your Finances Deserve Clarity, Not Complexity.",
  },
  "about.hero.subheadline": {
    label: "Page Subheadline",
    section: "hero",
    defaultValue:
      'You shouldn\'t need a finance degree or a CFO to answer the question: "Can my business afford this?"',
  },
  "features.hero.headline": {
    label: "Page Headline",
    section: "hero",
    defaultValue: "Everything You Need to Model Your Future",
  },
  "features.hero.subheadline": {
    label: "Page Subheadline",
    section: "hero",
    defaultValue:
      "Horizon gives you the tools to understand your business, plan for what's ahead, and make decisions with confidence — without wrestling with financial complexity.",
  },
  "pricing.hero.headline": {
    label: "Page Headline",
    section: "hero",
    defaultValue: "Simple, Transparent Pricing",
  },
  "pricing.hero.subheadline": {
    label: "Page Subheadline",
    section: "hero",
    defaultValue:
      "Start free. Upgrade when you need more. No surprises, no hidden fees, no credit card required to begin.",
  },
  "pricing.beta.banner": {
    label: "Beta Banner Text",
    section: "beta",
    defaultValue:
      "Horizon is currently in beta. All plans are live — start building today.",
  },
};
