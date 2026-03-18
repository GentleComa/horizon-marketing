/**
 * Lead Scoring Engine
 * Scores contact form submissions 0-100 based on multiple signals
 */

type LeadInput = {
  email: string;
  name: string;
  message: string;
  topic: string;
  company?: string;
  phone?: string;
};

type LeadResult = {
  score: number;
  priority: "low" | "medium" | "high" | "urgent";
  signals: string[];
};

// High-value email domains (enterprise/corporate)
const HIGH_VALUE_DOMAINS = [
  "google.com",
  "microsoft.com",
  "apple.com",
  "amazon.com",
  "meta.com",
  "salesforce.com",
  "oracle.com",
  "ibm.com",
  "adobe.com",
  "stripe.com",
  "shopify.com",
  "hubspot.com",
  "slack.com",
  "zoom.us",
  "atlassian.com",
];

// Low-value / free email domains
const FREE_EMAIL_DOMAINS = [
  "gmail.com",
  "yahoo.com",
  "hotmail.com",
  "outlook.com",
  "aol.com",
  "icloud.com",
  "protonmail.com",
  "mail.com",
  "yandex.com",
  "zoho.com",
];

// High-intent keywords in message
const HIGH_INTENT_KEYWORDS = [
  "demo",
  "pricing",
  "enterprise",
  "team",
  "budget",
  "purchase",
  "buy",
  "subscribe",
  "upgrade",
  "contract",
  "proposal",
  "quote",
  "implement",
  "integrate",
  "deploy",
  "timeline",
  "onboard",
];

// Medium-intent keywords
const MEDIUM_INTENT_KEYWORDS = [
  "interested",
  "learn more",
  "features",
  "compare",
  "trial",
  "evaluate",
  "consider",
  "explore",
  "looking for",
  "need",
  "solution",
  "tool",
  "platform",
  "software",
];

// Topic priority weights
const TOPIC_SCORES: Record<string, number> = {
  demo_request: 25,
  pricing_question: 20,
  partnership: 20,
  support: 10,
  feedback: 5,
  other: 5,
};

export function scoreContact(input: LeadInput): LeadResult {
  let score = 0;
  const signals: string[] = [];

  // 1. Topic score (0-25)
  const topicScore = TOPIC_SCORES[input.topic] || 5;
  score += topicScore;
  if (topicScore >= 20) {
    signals.push(`High-value topic: ${input.topic.replace("_", " ")}`);
  }

  // 2. Email domain analysis (0-20)
  const domain = input.email.split("@")[1]?.toLowerCase() || "";
  if (HIGH_VALUE_DOMAINS.includes(domain)) {
    score += 20;
    signals.push(`Enterprise domain: ${domain}`);
  } else if (!FREE_EMAIL_DOMAINS.includes(domain) && domain.includes(".")) {
    // Custom/corporate domain (not free email)
    score += 12;
    signals.push(`Business domain: ${domain}`);
  } else {
    score += 3;
    signals.push("Personal email domain");
  }

  // 3. Company provided (0-10)
  if (input.company && input.company.trim().length > 1) {
    score += 10;
    signals.push("Company name provided");
  }

  // 4. Phone provided (0-10)
  if (input.phone && input.phone.trim().length > 5) {
    score += 10;
    signals.push("Phone number provided");
  }

  // 5. Message content analysis (0-25)
  const messageLower = input.message.toLowerCase();

  // High-intent keywords
  const highIntentMatches = HIGH_INTENT_KEYWORDS.filter(kw =>
    messageLower.includes(kw)
  );
  if (highIntentMatches.length > 0) {
    const keywordScore = Math.min(highIntentMatches.length * 5, 20);
    score += keywordScore;
    signals.push(
      `High-intent keywords: ${highIntentMatches.slice(0, 3).join(", ")}`
    );
  }

  // Medium-intent keywords
  const mediumIntentMatches = MEDIUM_INTENT_KEYWORDS.filter(kw =>
    messageLower.includes(kw)
  );
  if (mediumIntentMatches.length > 0 && highIntentMatches.length === 0) {
    const keywordScore = Math.min(mediumIntentMatches.length * 3, 10);
    score += keywordScore;
    signals.push(
      `Interest keywords: ${mediumIntentMatches.slice(0, 3).join(", ")}`
    );
  }

  // 6. Message length/quality (0-10)
  const wordCount = input.message.split(/\s+/).length;
  if (wordCount >= 50) {
    score += 10;
    signals.push("Detailed message (50+ words)");
  } else if (wordCount >= 20) {
    score += 5;
    signals.push("Moderate message length");
  } else {
    score += 2;
  }

  // Cap at 100
  score = Math.min(score, 100);

  // Determine priority
  let priority: "low" | "medium" | "high" | "urgent";
  if (score >= 75) {
    priority = "urgent";
  } else if (score >= 50) {
    priority = "high";
  } else if (score >= 25) {
    priority = "medium";
  } else {
    priority = "low";
  }

  return { score, priority, signals };
}

/**
 * Generate auto-reply content based on topic
 */
export function getAutoReplyContent(
  topic: string,
  name: string
): { subject: string; body: string } {
  const firstName = name.split(" ")[0] || "there";

  const replies: Record<string, { subject: string; body: string }> = {
    demo_request: {
      subject: "Your Horizon Demo Request - We'll Be in Touch!",
      body: `Hi ${firstName},

Thank you for your interest in seeing Horizon in action! We're excited to show you how our financial modeling platform can help your business.

Here's what to expect next:
- A member of our team will reach out within 1 business day to schedule your personalized demo
- In the meantime, you can explore our live demo at https://demo.startupanthology.com
- Check out our methodology report for a deeper look at how Horizon works

If you have any immediate questions, feel free to reply to this email.

Best regards,
The Startup Anthology Team
info@startupanthology.com`,
    },
    pricing_question: {
      subject: "Horizon Pricing Information - Thank You for Reaching Out",
      body: `Hi ${firstName},

Thank you for your interest in Horizon's pricing! We want to make sure you find the right plan for your needs.

Quick overview of our plans:
- Free: 1 model, core financial statements, basic AI assistance
- Pro ($25/mo): Unlimited models, all business types, full KPIs, team planning
- Premium ($50/mo): Everything in Pro + enhanced AI insights, strategic recommendations

A team member will follow up within 1 business day to discuss which plan best fits your needs and answer any specific questions.

You can also view full pricing details at our website.

Best regards,
The Startup Anthology Team
info@startupanthology.com`,
    },
    partnership: {
      subject: "Partnership Inquiry Received - Startup Anthology",
      body: `Hi ${firstName},

Thank you for reaching out about a potential partnership with Startup Anthology! We're always excited to explore collaboration opportunities.

We'll review your inquiry and a member of our partnerships team will be in touch within 1-2 business days to discuss next steps.

In the meantime, you can learn more about our mission and products at startupanthology.com.

Best regards,
The Startup Anthology Team
info@startupanthology.com`,
    },
    support: {
      subject: "Support Request Received - Startup Anthology",
      body: `Hi ${firstName},

Thank you for reaching out to our support team. We've received your message and will get back to you within 1 business day.

For the fastest support, you can also use the in-app support chat within Horizon.

Best regards,
The Startup Anthology Support Team
info@startupanthology.com`,
    },
    feedback: {
      subject: "Thank You for Your Feedback - Startup Anthology",
      body: `Hi ${firstName},

Thank you for taking the time to share your feedback! Your input is invaluable in helping us improve Horizon and better serve our community.

We carefully review every piece of feedback and use it to guide our product development. If your feedback requires a response, we'll be in touch within 1-2 business days.

Best regards,
The Startup Anthology Team
info@startupanthology.com`,
    },
    other: {
      subject: "Thank You for Contacting Startup Anthology",
      body: `Hi ${firstName},

Thank you for reaching out to Startup Anthology! We've received your message and will get back to you within 1 business day.

In the meantime, feel free to explore:
- Our financial modeling platform, Horizon
- The live demo at https://demo.startupanthology.com
- Our resources and methodology report

Best regards,
The Startup Anthology Team
info@startupanthology.com`,
    },
  };

  return replies[topic] || replies.other;
}
