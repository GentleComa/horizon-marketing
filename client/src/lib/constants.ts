// Image URLs - Real Horizon app screenshots
export const IMAGES = {
  // Real app screenshot from demo page - full dashboard view
  heroAbstract: "https://files.manuscdn.com/user_upload_by_module/session_file/310519663348395478/JClrLNNefiSgtMBm.webp",
  // Real app screenshot - dashboard with KPIs
  dashboardShowcase: "https://files.manuscdn.com/user_upload_by_module/session_file/310519663348395478/JClrLNNefiSgtMBm.webp",
  // Scenario planning feature screenshot
  featuresGrid: "https://files.manuscdn.com/user_upload_by_module/session_file/310519663348395478/jDAudioArMTwGEjQ.png",
  // Financial projections showing transition from losses (red) to profitability (green)
  scenarioPlanning: "https://files.manuscdn.com/user_upload_by_module/session_file/310519663348395478/vRXoBdKRtXkzwELo.webp",
  // Keep CTA background as is
  ctaBackground: "https://private-us-east-1.manuscdn.com/sessionFile/p1TksytjTEuKtZbtkskp7B/sandbox/NsrBYKaiavWlYIWsf0aDUa-img-5_1770879805000_na1fn_Y3RhLWJhY2tncm91bmQ.png?x-oss-process=image/resize,w_1920,h_1920/format,webp/quality,q_80&Expires=1798761600&Policy=eyJTdGF0ZW1lbnQiOlt7IlJlc291cmNlIjoiaHR0cHM6Ly9wcml2YXRlLXVzLWVhc3QtMS5tYW51c2Nkbi5jb20vc2Vzc2lvbkZpbGUvcDFUa3N5dGpURXVLdFpidGtza3A3Qi9zYW5kYm94L05zckJZS2FpYXZXbFlJV3NmMGFEVWEtaW1nLTVfMTc3MDg3OTgwNTAwMF9uYTFmbl9ZM1JoTFdKaFkydG5jbTkxYm1RLnBuZz94LW9zcy1wcm9jZXNzPWltYWdlL3Jlc2l6ZSx3XzE5MjAsaF8xOTIwL2Zvcm1hdCx3ZWJwL3F1YWxpdHkscV84MCIsIkNvbmRpdGlvbiI6eyJEYXRlTGVzc1RoYW4iOnsiQVdTOkVwb2NoVGltZSI6MTc5ODc2MTYwMH19fV19&Key-Pair-Id=K2HSFNDJXOU9YS&Signature=WAv-3B1vjpNHSOUIeEH~7BQYriNLLNuuPkylxlvWFyON4M7YQEV0daEJnpcRCaPXsuSRrTlBfndxyb-zax4jjgjuzwe76GeKn2abu2CggthZDBDJKHm8IYBqlZlJi8rSiCLH5P2oIP6a3DBRYkATw-YGrTIdWxGlM7M53aapz3T~nJYuoO2u4Cm1DTNra0MAfZPFFqnd2zIUw9hvRI31tplql7BX~SpdX3KMdbu8R99EkikIJJ6-jEKzmge7CxjyvCOvaS1DCmGz245Fb~oWJBqinnL~eVg~F1l-kAG8ll5ayStIchsk11kcF63wlAm3C0y7RbJHY9x-A~10HQxSmw__",
};

// Startup Anthology Brand (from Canva brand kit)
// This IS the StartupAnthology.com site. Horizon is the flagship product.
export const BRAND = {
  logoSquare: "https://files.manuscdn.com/user_upload_by_module/session_file/310519663348395478/AjcWAhsdQCZYVtkz.png",
  logoHorizontalLight: "https://files.manuscdn.com/user_upload_by_module/session_file/310519663348395478/EAOXZcNaTSqbSRzV.png",
  logoHorizontalDark: "https://files.manuscdn.com/user_upload_by_module/session_file/310519663348395478/XEOcZbRPOfzydCAW.png",
  // New full horizontal logos (with icon + text)
  logoHorizontalBlack: "https://files.manuscdn.com/user_upload_by_module/session_file/310519663348395478/FTiOAToyzVuqOLqw.png",
  logoHorizontalWhite: "https://files.manuscdn.com/user_upload_by_module/session_file/310519663348395478/KvEQMEaJeMBcHXvd.png",
  taglineLight: "https://files.manuscdn.com/user_upload_by_module/session_file/310519663348395478/BEkpzhdBgwhyoVsv.png",
  taglineDark: "https://files.manuscdn.com/user_upload_by_module/session_file/310519663348395478/DjVIeEIfXmYoMyBG.png",
  gold: "#bb935b",
  black: "#1a1a1a",
};

// Horizon app URLs (the product, hosted at horizon.startupanthology.com)
export const HORIZON_URL = "https://horizon.startupanthology.com";
export const LOGIN_URL = `${HORIZON_URL}/api/login`;
export const DEMO_URL = `${HORIZON_URL}/demo`;

// Methodology PDF
export const METHODOLOGY_PDF_URL = "https://files.manuscdn.com/user_upload_by_module/session_file/310519663348395478/UzMKRjZTZHUbpsRb.pdf";

export const BUSINESS_TYPES = [
  { label: "SaaS", icon: "Layers" },
  { label: "E-Commerce", icon: "ShoppingCart" },
  { label: "Professional Services", icon: "Briefcase" },
  { label: "Marketplace", icon: "Store" },
  { label: "Contractor/Construction", icon: "HardHat" },
  { label: "Land Development", icon: "MapPin" },
  { label: "Real Estate", icon: "Building" },
  { label: "Homestead Development", icon: "Home" },
  { label: "Custom", icon: "Target" },
] as const;
