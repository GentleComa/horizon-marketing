/*
 * Design: "Warm Precision" — Live Demo (Embedded)
 * Embeds the Horizon live demo from horizon.startupanthology.com/demo
 * between the marketing site's Nav and Footer.
 */
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import { DEMO_URL, SIGNUP_URL, BRAND, IMAGES } from "@/lib/constants";
import { SITE_URL, SITE_NAME } from "@shared/const";
import { Helmet } from "react-helmet-async";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";

export default function Demo() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Helmet>
        <title>Live Demo — Try Horizon | Startup Anthology</title>
        <meta
          name="description"
          content="Explore a fully functional demo of Horizon with sample data. See how financial modeling works before creating your own account."
        />
        <meta property="og:title" content="Live Demo — Try Horizon" />
        <meta
          property="og:description"
          content="Explore a fully functional demo of Horizon with sample data. See how financial modeling works before creating your own account."
        />
        <meta property="og:type" content="website" />
        <meta property="og:image" content={IMAGES.dashboardShowcase} />
        <meta property="og:url" content={`${SITE_URL}/demo`} />
        <meta property="og:site_name" content={SITE_NAME} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Live Demo — Try Horizon" />
        <meta
          name="twitter:description"
          content="Explore a fully functional demo of Horizon with sample data. See how financial modeling works before creating your own account."
        />
        <meta name="twitter:image" content={IMAGES.dashboardShowcase} />
        <link rel="canonical" href={`${SITE_URL}/demo`} />
      </Helmet>
      <Nav />
      <main className="flex-1 pt-16">
        <div
          className="w-full"
          style={{ maxWidth: "1200px", margin: "0 auto" }}
        >
          <iframe
            src={DEMO_URL}
            title="Horizon Live Demo"
            className="w-full border-0"
            style={{ width: "100%", height: "800px" }}
            loading="lazy"
            allow="clipboard-read; clipboard-write"
          />
        </div>
        <div className="flex justify-center py-10 px-4">
          <a href={SIGNUP_URL("free")}>
            <Button
              size="lg"
              className="text-white shadow-lg"
              style={{ backgroundColor: BRAND.gold }}
            >
              Try it free — no credit card required
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </a>
        </div>
      </main>
      <Footer />
    </div>
  );
}
