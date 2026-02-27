import { Router } from "express";

const SITE_URL = "https://startupanthology.com";

const POSTS = [
  {
    slug: "saas-runway-bank-balance-trap",
    title: "SaaS Runway: The Bank Balance Trap",
    excerpt: "Your bank balance is not your runway. Here's the difference — and why it matters when you're making hiring decisions.",
    category: "SaaS & Subscriptions",
    date: "Mon, 24 Feb 2026 08:00:00 +0000",
  },
  {
    slug: "marketplace-gmv-vs-revenue",
    title: "Marketplace Dynamics: GMV vs. Revenue",
    excerpt: "GMV is not revenue. If you're building a marketplace, this distinction will come up in every investor conversation you have.",
    category: "Marketplace & Platforms",
    date: "Sat, 21 Feb 2026 08:00:00 +0000",
  },
  {
    slug: "service-business-cash-flow-gaps",
    title: "Managing Cash Flow Gaps in a Service Business",
    excerpt: "Service businesses spend money before clients pay. Here's how to model that timing gap — and avoid running out of cash while technically profitable.",
    category: "Services & Consulting",
    date: "Thu, 19 Feb 2026 08:00:00 +0000",
  },
  {
    slug: "scenario-planning-guide",
    title: "Best Case, Worst Case: How to Build Scenarios",
    excerpt: "A financial model isn't a prediction. It's a tool for stress-testing your assumptions. Here's how to set up optimistic, base, and pessimistic scenarios in Horizon.",
    category: "Strategy",
    date: "Mon, 17 Feb 2026 08:00:00 +0000",
  },
  {
    slug: "hiring-budget-guide",
    title: "Budgeting for Teams: Salary vs. Fully Loaded Cost",
    excerpt: "A $100K salary doesn't cost $100K. Here's how to calculate what an employee actually costs — and why it matters for your financial model.",
    category: "Expenses",
    date: "Sat, 14 Feb 2026 08:00:00 +0000",
  },
  {
    slug: "ltv-cac-explained",
    title: "LTV:CAC Ratio — The Metric Investors Obsess Over",
    excerpt: "What is a good LTV:CAC ratio? What does it actually measure? Here's a plain-language explanation of the metric that shows up in every SaaS investor conversation.",
    category: "Metrics",
    date: "Thu, 12 Feb 2026 08:00:00 +0000",
  },
  {
    slug: "job-costing-for-contractors",
    title: "Understanding Job Costing for Contractors",
    excerpt: "Job costing is how contractors know if a project made money. Here's how it works, why it matters, and how to use it to set better bid prices.",
    category: "Contractor & Services",
    date: "Mon, 10 Feb 2026 08:00:00 +0000",
  },
  {
    slug: "understanding-forecast-logic-flow",
    title: "Understanding Your Forecast's Flow: From Inputs to Net Income",
    excerpt: "A financial model is a chain of connected assumptions. Here's how the pieces connect — from customer acquisition all the way down to your bottom line.",
    category: "Getting Started",
    date: "Thu, 29 Jan 2026 08:00:00 +0000",
  },
  {
    slug: "guided-setup-wizard-tutorial",
    title: "Build Your First Financial Model in Minutes",
    excerpt: "Blank-page syndrome is real. Here's how to get a working financial model built fast — and what to focus on once you have the structure in place.",
    category: "Getting Started",
    date: "Thu, 22 Jan 2026 08:00:00 +0000",
  },
  {
    slug: "comparing-financial-scenarios",
    title: "Reading Your Scenario Results: What the Numbers Are Telling You",
    excerpt: "Running scenarios is step one. Step two is knowing what to do with the output. Here's how to interpret the gap between your optimistic and pessimistic cases.",
    category: "Strategy",
    date: "Thu, 15 Jan 2026 08:00:00 +0000",
  },
  {
    slug: "real-estate-noi-cap-rate",
    title: "Real Estate NOI and Cap Rate Analysis",
    excerpt: "Net Operating Income and Cap Rate are the two numbers that drive every real estate investment decision. Here's what they mean and how to use them.",
    category: "Property & Real Estate",
    date: "Thu, 08 Jan 2026 08:00:00 +0000",
  },
  {
    slug: "land-development-absorption-rate",
    title: "Managing Absorption Rate in Land Development",
    excerpt: "Absorption rate determines when your cash comes in. Here's how to forecast lot sales velocity, plan your development phases, and manage cash flow in a land development project.",
    category: "Property & Real Estate",
    date: "Mon, 05 Jan 2026 08:00:00 +0000",
  },
];

function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export function registerRssRoute(app: ReturnType<typeof Router>): void {
  (app as any).get("/feed.xml", (_req: any, res: any) => {
    const items = POSTS.map((post) => `
    <item>
      <title>${escapeXml(post.title)}</title>
      <link>${SITE_URL}/blog/${post.slug}</link>
      <guid isPermaLink="true">${SITE_URL}/blog/${post.slug}</guid>
      <description>${escapeXml(post.excerpt)}</description>
      <category>${escapeXml(post.category)}</category>
      <pubDate>${post.date}</pubDate>
    </item>`).join("\n");

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Startup Anthology Blog</title>
    <link>${SITE_URL}/blog</link>
    <description>Financial modeling tips, startup planning guides, and fundraising strategy for startup employees and founders.</description>
    <language>en-us</language>
    <lastBuildDate>${POSTS[0].date}</lastBuildDate>
    <atom:link href="${SITE_URL}/feed.xml" rel="self" type="application/rss+xml" />
    <image>
      <url>https://files.manuscdn.com/user_upload_by_module/session_file/310519663348395478/xMAcqDsYLelxJDsQ.png</url>
      <title>Startup Anthology Blog</title>
      <link>${SITE_URL}/blog</link>
    </image>
${items}
  </channel>
</rss>`;

    res.set("Content-Type", "application/rss+xml; charset=utf-8");
    res.set("Cache-Control", "public, max-age=3600");
    res.send(xml);
  });
}
