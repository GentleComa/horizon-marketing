/*
 * Design: "Warm Precision" — Live Demo (Embedded)
 * Embeds the Horizon live demo from horizon.startupanthology.com/demo
 * between the marketing site's Nav and Footer.
 */
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import { DEMO_URL } from "@/lib/constants";
import { Helmet } from "react-helmet-async";

export default function Demo() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Helmet>
        <title>Live Demo — Try Horizon | Startup Anthology</title>
        <meta
          name="description"
          content="Explore a fully functional demo of Horizon with sample data. See how financial modeling works before creating your own account."
        />
        <link rel="canonical" href="https://startupanthology.com/demo" />
      </Helmet>
      <Nav />
      <main className="flex-1 pt-16">
        <iframe
          src={DEMO_URL}
          title="Horizon Live Demo"
          className="w-full border-0"
          style={{ height: "800px" }}
          loading="lazy"
          allow="clipboard-read; clipboard-write"
        />
      </main>
      <Footer />
    </div>
  );
}
