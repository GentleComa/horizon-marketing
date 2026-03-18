/*
 * Design: "Warm Precision" — Contact / Demo Page
 * This IS StartupAnthology.com. Horizon is the flagship product.
 * Now powered by backend tRPC with lead scoring, hCaptcha, and automations.
 */
import { useState, useRef, FormEvent } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import { BRAND, IMAGES } from "@/lib/constants";
import {
  ArrowRight,
  Mail,
  MessageCircle,
  ExternalLink,
  Building2,
  Phone,
  Calendar,
} from "lucide-react";
import { Helmet } from "react-helmet-async";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";
import HCaptcha from "@hcaptcha/react-hcaptcha";

const HCAPTCHA_SITE_KEY = import.meta.env.VITE_HCAPTCHA_SITE_KEY || "";

const TOPICS = [
  { value: "demo_request", label: "Request a Demo" },
  { value: "pricing_question", label: "Pricing Question" },
  { value: "contractor_construction", label: "Contractor/Construction Model" },
  { value: "partnership", label: "Partnership Inquiry" },
  { value: "support", label: "Support" },
  { value: "feedback", label: "Feedback" },
  { value: "other", label: "Other" },
] as const;

type TopicValue = (typeof TOPICS)[number]["value"];

export default function Contact() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [topic, setTopic] = useState<TopicValue>("other");
  const [company, setCompany] = useState("");
  const [phone, setPhone] = useState("");
  const [captchaToken, setCaptchaToken] = useState("");
  const captchaRef = useRef<HCaptcha>(null);

  const submitMutation = trpc.analytics.submitContactForm.useMutation({
    onSuccess: () => {
      toast.success(
        "Thank you for reaching out! We'll get back to you within one business day."
      );
      setName("");
      setEmail("");
      setMessage("");
      setTopic("other");
      setCompany("");
      setPhone("");
      setCaptchaToken("");
      captchaRef.current?.resetCaptcha();
    },
    onError: error => {
      toast.error(
        error.message ||
          "Something went wrong. Please try again or email us directly at info@startupanthology.com"
      );
      captchaRef.current?.resetCaptcha();
      setCaptchaToken("");
    },
  });

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!captchaToken) {
      toast.error("Please complete the CAPTCHA verification.");
      return;
    }

    submitMutation.mutate({
      name,
      email,
      message,
      topic,
      company: company || undefined,
      phone: phone || undefined,
      captchaToken,
    });
  };

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>
          Contact Startup Anthology — Questions, Demos & Partnerships
        </title>
        <meta
          name="description"
          content="Get in touch with the Startup Anthology team. Request a demo of Horizon, ask a pricing question, or reach out about partnerships."
        />
        <meta property="og:title" content="Contact Startup Anthology" />
        <meta
          property="og:description"
          content="Get in touch with the Startup Anthology team. Request a demo of Horizon, ask a pricing question, or reach out about partnerships."
        />
        <meta property="og:type" content="website" />
        <meta property="og:image" content={IMAGES.dashboardShowcase} />
        <meta
          property="og:url"
          content="https://startupanthology.com/contact"
        />
        <meta property="og:site_name" content="Startup Anthology" />
        <meta name="twitter:card" content="summary_large_image" />
        <link rel="canonical" href="https://startupanthology.com/contact" />
      </Helmet>
      <Nav />
      <main className="pt-16">
        {/* Hero */}
        <section className="py-24 lg:py-32">
          <div className="max-w-4xl mx-auto px-4 text-center">
            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight mb-6">
              Get in Touch
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
              Questions about Horizon or Startup Anthology? Want to see a live
              demo? Reach out and we'll get back to you within one business day.
            </p>
          </div>
        </section>

        {/* Contact Grid */}
        <section className="pb-20">
          <div className="max-w-5xl mx-auto px-4">
            <div className="grid gap-8 lg:grid-cols-2">
              {/* Contact Form */}
              <div className="bg-card rounded-xl border border-border/60 shadow-sm p-8">
                <h2 className="text-2xl font-bold mb-2">Send Us a Message</h2>
                <p className="text-sm text-muted-foreground mb-6">
                  Fill out the form below and our team will respond within one
                  business day.
                </p>
                <form onSubmit={handleSubmit} className="space-y-4">
                  {/* Topic */}
                  <div>
                    <label
                      htmlFor="topic"
                      className="block text-sm font-medium mb-1.5"
                    >
                      Topic
                    </label>
                    <select
                      id="topic"
                      value={topic}
                      onChange={e => setTopic(e.target.value as TopicValue)}
                      className="w-full px-3 py-2.5 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring/50"
                    >
                      {TOPICS.map(t => (
                        <option key={t.value} value={t.value}>
                          {t.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Name */}
                  <div>
                    <label
                      htmlFor="name"
                      className="block text-sm font-medium mb-1.5"
                    >
                      Name <span className="text-destructive">*</span>
                    </label>
                    <input
                      id="name"
                      type="text"
                      value={name}
                      onChange={e => setName(e.target.value)}
                      required
                      maxLength={255}
                      className="w-full px-3 py-2.5 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring/50"
                      placeholder="Your name"
                    />
                  </div>

                  {/* Email */}
                  <div>
                    <label
                      htmlFor="email"
                      className="block text-sm font-medium mb-1.5"
                    >
                      Email <span className="text-destructive">*</span>
                    </label>
                    <input
                      id="email"
                      type="email"
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      required
                      maxLength={320}
                      className="w-full px-3 py-2.5 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring/50"
                      placeholder="you@company.com"
                    />
                  </div>

                  {/* Company & Phone (side by side) */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="company"
                        className="block text-sm font-medium mb-1.5"
                      >
                        <span className="flex items-center gap-1.5">
                          <Building2
                            className="h-3.5 w-3.5"
                            style={{ color: BRAND.gold }}
                          />
                          Company
                        </span>
                      </label>
                      <input
                        id="company"
                        type="text"
                        value={company}
                        onChange={e => setCompany(e.target.value)}
                        maxLength={255}
                        className="w-full px-3 py-2.5 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring/50"
                        placeholder="Your company"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="phone"
                        className="block text-sm font-medium mb-1.5"
                      >
                        <span className="flex items-center gap-1.5">
                          <Phone
                            className="h-3.5 w-3.5"
                            style={{ color: BRAND.gold }}
                          />
                          Phone
                        </span>
                      </label>
                      <input
                        id="phone"
                        type="tel"
                        value={phone}
                        onChange={e => setPhone(e.target.value)}
                        maxLength={50}
                        className="w-full px-3 py-2.5 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring/50"
                        placeholder="+1 (555) 000-0000"
                      />
                    </div>
                  </div>

                  {/* Message */}
                  <div>
                    <label
                      htmlFor="message"
                      className="block text-sm font-medium mb-1.5"
                    >
                      Message <span className="text-destructive">*</span>
                    </label>
                    <textarea
                      id="message"
                      value={message}
                      onChange={e => setMessage(e.target.value)}
                      required
                      rows={5}
                      maxLength={5000}
                      className="w-full px-3 py-2.5 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring/50 resize-none"
                      placeholder="Tell us how we can help..."
                    />
                    <p className="text-xs text-muted-foreground mt-1 text-right">
                      {message.length}/5000
                    </p>
                  </div>

                  {/* hCaptcha */}
                  {HCAPTCHA_SITE_KEY && (
                    <div className="flex justify-center">
                      <HCaptcha
                        ref={captchaRef}
                        sitekey={HCAPTCHA_SITE_KEY}
                        onVerify={token => setCaptchaToken(token)}
                        onExpire={() => setCaptchaToken("")}
                        onError={() => setCaptchaToken("")}
                      />
                    </div>
                  )}

                  <Button
                    type="submit"
                    disabled={
                      submitMutation.isPending ||
                      (!captchaToken && !!HCAPTCHA_SITE_KEY)
                    }
                    className="w-full text-white"
                    style={{ backgroundColor: BRAND.gold }}
                  >
                    {submitMutation.isPending ? "Sending..." : "Send Message"}
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </form>
              </div>

              {/* Right Column — Quick Links */}
              <div className="space-y-6">
                {/* Demo CTA */}
                <div className="bg-card rounded-xl border border-border/60 shadow-sm p-8">
                  <h3 className="text-xl font-bold mb-3">
                    See Horizon in Action
                  </h3>
                  <p className="text-sm text-muted-foreground mb-5 leading-relaxed">
                    Explore a fully functional demo with sample data. No account
                    required — see how financial modeling works before you sign
                    up.
                  </p>
                  <Link href="/demo">
                    <Button
                      className="w-full text-white"
                      style={{ backgroundColor: BRAND.gold }}
                    >
                      Launch Live Demo
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </Link>
                </div>

                {/* Topic Hints */}
                <div className="bg-card rounded-xl border border-border/60 shadow-sm p-8">
                  <h3 className="text-xl font-bold mb-4">What to Expect</h3>
                  <div className="space-y-3 text-sm">
                    <div className="flex items-start gap-2">
                      <span
                        className="shrink-0 w-2 h-2 rounded-full mt-1.5"
                        style={{ backgroundColor: BRAND.gold }}
                      />
                      <p>
                        <span className="font-medium">Demo Requests</span> —
                        We'll schedule a personalized walkthrough within 1
                        business day
                      </p>
                    </div>
                    <div className="flex items-start gap-2">
                      <span
                        className="shrink-0 w-2 h-2 rounded-full mt-1.5"
                        style={{ backgroundColor: BRAND.gold }}
                      />
                      <p>
                        <span className="font-medium">Pricing Questions</span> —
                        Get a detailed breakdown tailored to your team size and
                        needs
                      </p>
                    </div>
                    <div className="flex items-start gap-2">
                      <span
                        className="shrink-0 w-2 h-2 rounded-full mt-1.5"
                        style={{ backgroundColor: BRAND.gold }}
                      />
                      <p>
                        <span className="font-medium">Partnerships</span> — Our
                        partnerships team will review and respond within 1-2
                        days
                      </p>
                    </div>
                    <div className="flex items-start gap-2">
                      <span
                        className="shrink-0 w-2 h-2 rounded-full mt-1.5"
                        style={{ backgroundColor: BRAND.gold }}
                      />
                      <p>
                        <span className="font-medium">Support</span> — For
                        fastest help, use the in-app chat in Horizon
                      </p>
                    </div>
                  </div>
                </div>

                {/* Schedule a Demo */}
                <div className="bg-card rounded-xl border border-border/60 shadow-sm p-8">
                  <h3 className="text-xl font-bold mb-3">Schedule a Demo</h3>
                  <p className="text-sm text-muted-foreground mb-5 leading-relaxed">
                    Want a personalized walkthrough of Horizon? Select "Request
                    a Demo" in the contact form or book a time directly.
                  </p>
                  <a href="mailto:info@startupanthology.com?subject=Demo%20Request">
                    <Button variant="outline" className="w-full border-border">
                      Book a Time
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </a>
                </div>

                {/* Direct Contact */}
                <div className="bg-card rounded-xl border border-border/60 shadow-sm p-8">
                  <h3 className="text-xl font-bold mb-4">
                    Other Ways to Reach Us
                  </h3>
                  <div className="space-y-4">
                    <div className="flex items-start gap-3">
                      <Mail
                        className="h-5 w-5 mt-0.5 shrink-0"
                        style={{ color: BRAND.gold }}
                      />
                      <div>
                        <p className="text-sm font-medium">Email</p>
                        <a
                          href="mailto:info@startupanthology.com"
                          className="text-sm text-muted-foreground hover:text-foreground transition-colors no-underline"
                        >
                          info@startupanthology.com
                        </a>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <MessageCircle
                        className="h-5 w-5 mt-0.5 shrink-0"
                        style={{ color: BRAND.gold }}
                      />
                      <div>
                        <p className="text-sm font-medium">In-App Support</p>
                        <p className="text-sm text-muted-foreground">
                          Log in to Horizon and use the built-in support chat
                          for the fastest response.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SA Logo Section */}
        <section className="py-16 border-t border-border/50">
          <div className="max-w-3xl mx-auto px-4 text-center">
            <div className="flex justify-center mb-6">
              <img
                src={BRAND.logoSquare}
                alt="Startup Anthology Logo"
                className="h-24 w-auto object-contain opacity-90"
              />
            </div>
            <p className="text-muted-foreground max-w-xl mx-auto">
              We're here to support startup employees and founders on their
              journey to financial clarity and success.
            </p>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
