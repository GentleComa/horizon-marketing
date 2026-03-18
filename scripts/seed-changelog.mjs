/**
 * Seed script: populate changelog_entries from the previously hardcoded data.
 * Run with: node scripts/seed-changelog.mjs
 *
 * Safe to re-run — checks for existing entries first and skips if already seeded.
 */

import mysql from "mysql2/promise";
import * as dotenv from "dotenv";
import { fileURLToPath } from "url";
import { dirname, resolve } from "path";

const __dirname = dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: resolve(__dirname, "../.env") });

const DATABASE_URL = process.env.DATABASE_URL;
if (!DATABASE_URL) {
  console.error("DATABASE_URL is not set.");
  process.exit(1);
}

// All changelog entries that were previously hardcoded in WhatsNew.tsx
// Each entry belongs to a version/release group.
const ENTRIES = [
  // v2.3 — Feb 27, 2026
  {
    version: "v2.3",
    title: "Contractor Model, Blog Launch & Admin CMS",
    date: "February 27, 2026",
    type: "new",
    description:
      "Added Contractor/Construction as a supported business type with job costing, bid margin, and overhead allocation modeling.",
    published: 1,
  },
  {
    version: "v2.3",
    title: "Contractor Model, Blog Launch & Admin CMS",
    date: "February 27, 2026",
    type: "new",
    description:
      "Launched the Startup Anthology Blog with 12 articles covering SaaS, marketplace, real estate, contractor, and general startup finance topics.",
    published: 1,
  },
  {
    version: "v2.3",
    title: "Contractor Model, Blog Launch & Admin CMS",
    date: "February 27, 2026",
    type: "new",
    description:
      "Blog posts are now database-driven. New articles can be published from the admin dashboard without a code deploy.",
    published: 1,
  },
  {
    version: "v2.3",
    title: "Contractor Model, Blog Launch & Admin CMS",
    date: "February 27, 2026",
    type: "new",
    description:
      "Added Blog CMS to the admin dashboard for creating, editing, publishing, and deleting posts.",
    published: 1,
  },
  {
    version: "v2.3",
    title: "Contractor Model, Blog Launch & Admin CMS",
    date: "February 27, 2026",
    type: "improved",
    description:
      "What's New page now has type filter pills (All / New Feature / Improvement / Bug Fix) to narrow the changelog by entry type.",
    published: 1,
  },
  {
    version: "v2.3",
    title: "Contractor Model, Blog Launch & Admin CMS",
    date: "February 27, 2026",
    type: "improved",
    description:
      "RSS feed at /feed.xml is now database-driven. New blog posts appear in the feed automatically when published.",
    published: 1,
  },

  // v2.2 — Feb 14, 2026
  {
    version: "v2.2",
    title: "PWA, Guides, Newsletter & Admin Analytics",
    date: "February 14, 2026",
    type: "new",
    description:
      "Site is now installable as a Progressive Web App (PWA) on mobile and desktop. Includes offline caching for core pages.",
    published: 1,
  },
  {
    version: "v2.2",
    title: "PWA, Guides, Newsletter & Admin Analytics",
    date: "February 14, 2026",
    type: "new",
    description:
      "Added three in-depth guides: Getting Started with Horizon, SaaS Financial Model walkthrough, and Understanding Financial Statements.",
    published: 1,
  },
  {
    version: "v2.2",
    title: "PWA, Guides, Newsletter & Admin Analytics",
    date: "February 14, 2026",
    type: "new",
    description:
      "Email newsletter subscribe form added to the Blog index page. Subscribers are stored in the database and visible in the admin dashboard.",
    published: 1,
  },
  {
    version: "v2.2",
    title: "PWA, Guides, Newsletter & Admin Analytics",
    date: "February 14, 2026",
    type: "new",
    description:
      "RSS feed added at /feed.xml. Subscribe link added to the footer and site <head>.",
    published: 1,
  },
  {
    version: "v2.2",
    title: "PWA, Guides, Newsletter & Admin Analytics",
    date: "February 14, 2026",
    type: "new",
    description:
      "Admin dashboard now includes a Newsletter Subscribers view with subscriber count and list.",
    published: 1,
  },
  {
    version: "v2.2",
    title: "PWA, Guides, Newsletter & Admin Analytics",
    date: "February 14, 2026",
    type: "improved",
    description:
      "Related articles in blog posts now pull from the same category, so suggestions are always relevant.",
    published: 1,
  },
  {
    version: "v2.2",
    title: "PWA, Guides, Newsletter & Admin Analytics",
    date: "February 14, 2026",
    type: "improved",
    description:
      "Resources page now includes a Latest Articles section pulling the three most recent blog posts.",
    published: 1,
  },

  // v2.1 — Feb 1, 2026
  {
    version: "v2.1",
    title: "Contact Automation, Admin CMS & Security Hardening",
    date: "February 1, 2026",
    type: "new",
    description:
      "Contact form now sends a branded auto-reply email via Gmail and posts a Slack notification to the team channel on every submission.",
    published: 1,
  },
  {
    version: "v2.1",
    title: "Contact Automation, Admin CMS & Security Hardening",
    date: "February 1, 2026",
    type: "new",
    description:
      "Lead scoring added to contact form submissions. Scores are based on email domain, topic, and message content.",
    published: 1,
  },
  {
    version: "v2.1",
    title: "Contact Automation, Admin CMS & Security Hardening",
    date: "February 1, 2026",
    type: "new",
    description:
      "Admin Content Management System added. Site images and text can now be updated from the dashboard without a code deploy.",
    published: 1,
  },
  {
    version: "v2.1",
    title: "Contact Automation, Admin CMS & Security Hardening",
    date: "February 1, 2026",
    type: "new",
    description:
      "Admin A/B Testing dashboard added. Create experiments, assign variants, and view conversion results.",
    published: 1,
  },
  {
    version: "v2.1",
    title: "Contact Automation, Admin CMS & Security Hardening",
    date: "February 1, 2026",
    type: "improved",
    description:
      "Security hardening: rate limiting on all API endpoints, Helmet security headers (CSP, HSTS, X-Frame-Options), and hCaptcha on the PDF download form.",
    published: 1,
  },
  {
    version: "v2.1",
    title: "Contact Automation, Admin CMS & Security Hardening",
    date: "February 1, 2026",
    type: "improved",
    description:
      "Contact form replaced Formspree with a native backend endpoint. Topic dropdown and hCaptcha spam protection added.",
    published: 1,
  },

  // v2.0 — Jan 20, 2026
  {
    version: "v2.0",
    title: "Admin Dashboard, Analytics & MFA",
    date: "January 20, 2026",
    type: "new",
    description:
      "Admin dashboard launched with sidebar navigation, page view analytics, PDF download tracking, and contact form analytics.",
    published: 1,
  },
  {
    version: "v2.0",
    title: "Admin Dashboard, Analytics & MFA",
    date: "January 20, 2026",
    type: "new",
    description:
      "Multi-Factor Authentication (MFA) added for admin accounts. TOTP-based setup with QR code enrollment.",
    published: 1,
  },
  {
    version: "v2.0",
    title: "Admin Dashboard, Analytics & MFA",
    date: "January 20, 2026",
    type: "new",
    description:
      "Admin user management page added. Admins can promote or demote users directly from the dashboard.",
    published: 1,
  },
  {
    version: "v2.0",
    title: "Admin Dashboard, Analytics & MFA",
    date: "January 20, 2026",
    type: "new",
    description:
      "Methodology PDF download gate added. Visitors enter their email to download the Horizon Health Score methodology document.",
    published: 1,
  },

  // v1.5 — Jan 5, 2026
  {
    version: "v1.5",
    title: "Nine Business Types, Suite V2 Teaser & Full SEO Pass",
    date: "January 5, 2026",
    type: "new",
    description:
      "Contractor/Construction added as the ninth supported business type across the site (Home, Features, Pricing, Methodology, About).",
    published: 1,
  },
  {
    version: "v1.5",
    title: "Nine Business Types, Suite V2 Teaser & Full SEO Pass",
    date: "January 5, 2026",
    type: "new",
    description:
      "Startup Anthology Suite V2 coming-soon teaser added to Home, About, Features, and Pricing pages.",
    published: 1,
  },
  {
    version: "v1.5",
    title: "Nine Business Types, Suite V2 Teaser & Full SEO Pass",
    date: "January 5, 2026",
    type: "improved",
    description:
      "Full SEO pass: dynamic document.title on all pages, Open Graph and Twitter Card meta tags, canonical URLs, and structured data on the Methodology page.",
    published: 1,
  },
  {
    version: "v1.5",
    title: "Nine Business Types, Suite V2 Teaser & Full SEO Pass",
    date: "January 5, 2026",
    type: "improved",
    description:
      "Audience messaging updated across all pages to prioritize startup employees before founders.",
    published: 1,
  },
  {
    version: "v1.5",
    title: "Nine Business Types, Suite V2 Teaser & Full SEO Pass",
    date: "January 5, 2026",
    type: "fix",
    description:
      "Fixed scroll-to-top behavior on route changes — pages now start at the top instead of inheriting the scroll position from the previous page.",
    published: 1,
  },

  // v1.0 — Dec 15, 2025
  {
    version: "v1.0",
    title: "Site Launch",
    date: "December 15, 2025",
    type: "new",
    description:
      "StartupAnthology.com launched. Includes Home, Features, Pricing, Methodology, About, Contact, Resources, and Blog pages.",
    published: 1,
  },
  {
    version: "v1.0",
    title: "Site Launch",
    date: "December 15, 2025",
    type: "new",
    description:
      "Horizon financial modeling platform introduced as the flagship product of Startup Anthology.",
    published: 1,
  },
  {
    version: "v1.0",
    title: "Site Launch",
    date: "December 15, 2025",
    type: "new",
    description:
      "Eight business type models available at launch: SaaS, E-Commerce, Marketplace, Professional Services, Land Development, Real Estate, Homestead Development, and Custom.",
    published: 1,
  },
];

async function main() {
  const conn = await mysql.createConnection(DATABASE_URL);

  try {
    // Check if already seeded
    const [rows] = await conn.execute(
      "SELECT COUNT(*) as count FROM changelog_entries"
    );
    const count = rows[0].count;

    if (count > 0) {
      console.log(
        `changelog_entries already has ${count} rows — skipping seed.`
      );
      return;
    }

    console.log(`Seeding ${ENTRIES.length} changelog entries...`);

    for (const entry of ENTRIES) {
      await conn.execute(
        `INSERT INTO changelog_entries (version, title, date, type, description, published)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [
          entry.version,
          entry.title,
          entry.date,
          entry.type,
          entry.description,
          entry.published,
        ]
      );
    }

    console.log(`Done. ${ENTRIES.length} entries inserted.`);
  } finally {
    await conn.end();
  }
}

main().catch(err => {
  console.error("Seed failed:", err);
  process.exit(1);
});
