/*
 * Design: "Warm Precision" — Contact / Demo Page
 * This IS StartupAnthology.com. Horizon is the flagship product.
 */
import { useState, useEffect, FormEvent } from "react";
import { Button } from "@/components/ui/button";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import { BRAND, DEMO_URL } from "@/lib/constants";
import { ArrowRight, Mail, MessageCircle, ExternalLink } from "lucide-react";
import { toast } from "sonner";

export default function Contact() {
  useEffect(() => {
    document.title = "Contact Us - Get in Touch | Startup Anthology";
  }, []);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const formData = new FormData(e.currentTarget);
      const response = await fetch("https://formspree.io/f/mwvnlypn", {
        method: "POST",
        body: formData,
        headers: {
          Accept: "application/json",
        },
      });

      if (response.ok) {
        toast.success("Thank you for reaching out! We'll get back to you within one business day.");
        setName("");
        setEmail("");
        setMessage("");
      } else {
        toast.error("Something went wrong. Please try again or email us directly at info@startupanthology.com");
      }
    } catch (error) {
      toast.error("Something went wrong. Please try again or email us directly at info@startupanthology.com");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Nav />
      <main className="pt-16">

        {/* Hero */}
        <section className="py-24 lg:py-32">
          <div className="max-w-4xl mx-auto px-4 text-center">
            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight mb-6">
              Get in Touch
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
              Have questions about Horizon or Startup Anthology? Want to see a live demo? We'd love to hear from you.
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
                  Fill out the form below and our team will respond within one business day.
                </p>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label htmlFor="name" className="block text-sm font-medium mb-1.5">Name</label>
                    <input
                      id="name"
                      name="name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                      className="w-full px-3 py-2.5 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring/50"
                      placeholder="Your name"
                    />
                  </div>
                  <div>
                    <label htmlFor="email" className="block text-sm font-medium mb-1.5">Email</label>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      className="w-full px-3 py-2.5 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring/50"
                      placeholder="you@company.com"
                    />
                  </div>
                  <div>
                    <label htmlFor="message" className="block text-sm font-medium mb-1.5">Message</label>
                    <textarea
                      id="message"
                      name="message"
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      required
                      rows={5}
                      className="w-full px-3 py-2.5 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring/50 resize-none"
                      placeholder="Tell us how we can help..."
                    />
                  </div>
                  <Button type="submit" disabled={isSubmitting} className="w-full text-white" style={{ backgroundColor: BRAND.gold }}>
                    {isSubmitting ? "Sending..." : "Send Message"}
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </form>
              </div>

              {/* Right Column — Quick Links */}
              <div className="space-y-6">
                {/* Demo CTA */}
                <div className="bg-card rounded-xl border border-border/60 shadow-sm p-8">
                  <h3 className="text-xl font-bold mb-3">See Horizon in Action</h3>
                  <p className="text-sm text-muted-foreground mb-5 leading-relaxed">
                    Explore a fully functional demo with sample data. No account required — see how financial modeling works before you sign up.
                  </p>
                  <a href={DEMO_URL} target="_blank" rel="noopener noreferrer">
                    <Button className="w-full text-white" style={{ backgroundColor: BRAND.gold }}>
                      Launch Live Demo
                      <ExternalLink className="ml-2 h-4 w-4" />
                    </Button>
                  </a>
                </div>

                {/* Direct Contact */}
                <div className="bg-card rounded-xl border border-border/60 shadow-sm p-8">
                  <h3 className="text-xl font-bold mb-4">Other Ways to Reach Us</h3>
                  <div className="space-y-4">
                    <div className="flex items-start gap-3">
                      <Mail className="h-5 w-5 mt-0.5 shrink-0" style={{ color: BRAND.gold }} />
                      <div>
                        <p className="text-sm font-medium">Email</p>
                        <a href="mailto:info@startupanthology.com" className="text-sm text-muted-foreground hover:text-foreground transition-colors no-underline">
                          info@startupanthology.com
                        </a>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <MessageCircle className="h-5 w-5 mt-0.5 shrink-0" style={{ color: BRAND.gold }} />
                      <div>
                        <p className="text-sm font-medium">In-App Support</p>
                        <p className="text-sm text-muted-foreground">
                          Log in to Horizon and use the built-in support chat for the fastest response.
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
                src="https://files.manuscdn.com/user_upload_by_module/session_file/310519663348395478/xMAcqDsYLelxJDsQ.png"
                alt="Startup Anthology Logo"
                className="h-24 w-auto object-contain opacity-90"
              />
            </div>
            <p className="text-muted-foreground max-w-xl mx-auto">
              We're here to support startup employees and founders on their journey to financial clarity and success.
            </p>
          </div>
        </section>

      </main>
      <Footer />
    </div>
  );
}
