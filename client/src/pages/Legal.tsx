/*
 * Design: "Warm Precision" — Legal Pages (Privacy Policy & Terms of Service)
 * This IS StartupAnthology.com. Horizon is the flagship product.
 */
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import { BRAND } from "@/lib/constants";
import { SITE_URL } from "@shared/const";
import { useRoute } from "wouter";
import { Helmet } from "react-helmet-async";

const PRIVACY_POLICY = {
  title: "Privacy Policy",
  updated: "February 2026",
  sections: [
    {
      heading: "Introduction",
      content:
        'Startup Anthology, LLC ("we," "us," or "our") operates the Horizon financial forecasting platform and the StartupAnthology.com website. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our services.',
    },
    {
      heading: "Information We Collect",
      content:
        "We collect information you provide directly, such as your name, email address, and company details when you create an account. We also collect usage data including pages visited, features used, and interaction patterns to improve our services. Financial data you enter into Horizon is stored securely and used solely to provide the forecasting service.",
    },
    {
      heading: "How We Use Your Information",
      content:
        "We use your information to provide, maintain, and improve our services; to communicate with you about your account and product updates; to provide customer support; and to comply with legal obligations. We do not sell your personal information to third parties.",
    },
    {
      heading: "Data Security",
      content:
        "We implement industry-standard security measures to protect your data, including encryption in transit and at rest, secure authentication, and regular security audits. Your financial model data is stored in isolated environments and is never shared with other users.",
    },
    {
      heading: "Third-Party Services",
      content:
        "We use third-party services including Stripe for payment processing, analytics tools for service improvement, and AI providers for our intelligent features. These providers are bound by their own privacy policies and our data processing agreements.",
    },
    {
      heading: "Your Rights",
      content:
        "You have the right to access, correct, or delete your personal information. You can export your data at any time using our built-in export features. To exercise these rights or for any privacy-related questions, contact us at support@startupanthology.com.",
    },
    {
      heading: "Changes to This Policy",
      content:
        'We may update this Privacy Policy from time to time. We will notify you of any changes by posting the new policy on this page and updating the "Last Updated" date.',
    },
  ],
};

const TERMS_OF_SERVICE = {
  title: "Terms of Service",
  updated: "February 2026",
  sections: [
    {
      heading: "Acceptance of Terms",
      content:
        'By accessing or using Horizon by Startup Anthology (the "Service"), you agree to be bound by these Terms of Service. If you do not agree to these terms, please do not use the Service.',
    },
    {
      heading: "Description of Service",
      content:
        'Horizon is a financial modeling and forecasting platform provided by Startup Anthology, LLC. The Service allows users to create financial models, generate projections, and analyze business scenarios. The Service is provided "as is" and is intended for informational purposes only.',
    },
    {
      heading: "User Accounts",
      content:
        "You are responsible for maintaining the confidentiality of your account credentials and for all activities that occur under your account. You must provide accurate and complete information when creating an account.",
    },
    {
      heading: "Subscription Plans",
      content:
        "Horizon offers Free, Pro, and Premium subscription plans. Paid plans are billed monthly or annually as selected. You may upgrade, downgrade, or cancel your subscription at any time. Cancellations take effect at the end of the current billing period.",
    },
    {
      heading: "Intellectual Property",
      content:
        "The Service, including its design, features, and content, is owned by Startup Anthology, LLC and is protected by intellectual property laws. Financial models and data you create using the Service remain your property.",
    },
    {
      heading: "Disclaimer",
      content:
        "The forecasts, projections, and analyses provided by Horizon are for informational purposes only and do not constitute financial, investment, tax, or professional advice. You should consult qualified professionals before making business or investment decisions based on information from the Service.",
    },
    {
      heading: "Limitation of Liability",
      content:
        "To the maximum extent permitted by law, Startup Anthology, LLC shall not be liable for any indirect, incidental, special, consequential, or punitive damages arising from your use of the Service.",
    },
    {
      heading: "Changes to Terms",
      content:
        "We reserve the right to modify these Terms of Service at any time. We will provide notice of significant changes via email or through the Service. Continued use of the Service after changes constitutes acceptance of the modified terms.",
    },
    {
      heading: "Contact",
      content:
        "For questions about these Terms of Service, please contact us at support@startupanthology.com.",
    },
  ],
};

export default function Legal() {
  const [isPrivacy] = useRoute("/legal/privacy-policy");
  const doc = isPrivacy ? PRIVACY_POLICY : TERMS_OF_SERVICE;

  const path = isPrivacy ? "/legal/privacy-policy" : "/legal/terms-of-service";
  const title = isPrivacy
    ? "Privacy Policy | Startup Anthology"
    : "Terms of Service | Startup Anthology";

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>{title}</title>
        <link rel="canonical" href={`${SITE_URL}${path}`} />
        <meta name="robots" content="noindex" />
      </Helmet>
      <Nav />
      <main className="pt-16">
        <section className="py-20 lg:py-28">
          <div className="max-w-3xl mx-auto px-4">
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight mb-2">
              {doc.title}
            </h1>
            <p className="text-sm text-muted-foreground mb-12">
              Last updated: {doc.updated}
            </p>
            <div className="space-y-8">
              {doc.sections.map(s => (
                <div key={s.heading}>
                  <h2 className="text-lg font-semibold font-sans mb-3">
                    {s.heading}
                  </h2>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {s.content}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* SA Logo Section */}
        <section className="py-16 border-t border-border/50">
          <div className="max-w-3xl mx-auto px-4 text-center">
            <div className="flex justify-center">
              <img
                src={BRAND.logoSquare}
                alt="Startup Anthology Logo"
                className="h-20 w-auto object-contain opacity-80"
              />
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
