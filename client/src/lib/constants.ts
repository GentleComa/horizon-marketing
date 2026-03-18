// Image URLs - Real Horizon app screenshots
const R2_BASE = "https://assets.startupanthology.com";

export const IMAGES = {
  heroAbstract: `${R2_BASE}/hero-abstract.webp`,
  dashboardShowcase: `${R2_BASE}/hero-abstract.webp`,
  featuresGrid: `${R2_BASE}/features-grid.png`,
  scenarioPlanning: `${R2_BASE}/scenario-planning.webp`,
  ctaBackground: `${R2_BASE}/cta-background.png`,
};

// Startup Anthology Brand (from Canva brand kit)
export const BRAND = {
  logoSquare: `${R2_BASE}/logo-square.png`,
  logoHorizontalLight: `${R2_BASE}/logo-horizontal-light.png`,
  logoHorizontalDark: `${R2_BASE}/logo-horizontal-dark.png`,
  logoHorizontalBlack: `${R2_BASE}/logo-horizontal-black.png`,
  logoHorizontalWhite: `${R2_BASE}/logo-horizontal-white.png`,
  taglineLight: `${R2_BASE}/tagline-light.png`,
  taglineDark: `${R2_BASE}/tagline-dark.png`,
  gold: "#bb935b",
  black: "#1a1a1a",
};

// Horizon app URLs (the product, hosted at horizon.startupanthology.com)
export const HORIZON_URL = "https://horizon.startupanthology.com";
export const AUTH_URL = `${HORIZON_URL}/auth`;
export const LOGIN_URL = AUTH_URL;
export const SIGNUP_URL = (plan: "beta" | "free" | "pro" | "premium") =>
  `${AUTH_URL}?plan=${plan}`;
export const DEMO_URL = `${HORIZON_URL}/demo`;

// Methodology PDF
export const METHODOLOGY_PDF_URL = `${R2_BASE}/methodology.pdf`;

export const BUSINESS_TYPES = [
  { label: "SaaS", icon: "Layers" },
  { label: "E-Commerce", icon: "ShoppingCart" },
  { label: "Professional Services", icon: "Briefcase" },
  { label: "Marketplace", icon: "Store" },
  { label: "Contractor/Construction", icon: "HardHat" },
  { label: "Land Development", icon: "MapPin" },
  { label: "Real Estate", icon: "Building" },
  { label: "Homestead Development", icon: "Home" },
  { label: "Equipment Leasing", icon: "Truck" },
  { label: "Insurance Broker", icon: "Shield" },
  { label: "Custom", icon: "Target" },
] as const;
