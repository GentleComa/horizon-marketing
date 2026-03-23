import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Home } from "lucide-react";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import { BRAND } from "@/lib/constants";
import { Helmet } from "react-helmet-async";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Helmet>
        <title>Page Not Found | Startup Anthology</title>
        <meta name="robots" content="noindex" />
      </Helmet>
      <Nav />
      <main className="flex-1 flex items-center justify-center px-4 py-20">
        <div className="text-center space-y-6 max-w-md">
          <p className="text-7xl font-bold" style={{ color: BRAND.gold }}>
            404
          </p>
          <h1 className="text-2xl font-semibold text-foreground">
            Page Not Found
          </h1>
          <p className="text-muted-foreground leading-relaxed">
            Sorry, the page you are looking for doesn't exist.
            <br />
            It may have been moved or deleted.
          </p>
          <Link href="/">
            <Button
              className="text-white"
              style={{ backgroundColor: BRAND.gold }}
            >
              <Home className="w-4 h-4 mr-2" />
              Go Home
            </Button>
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}
