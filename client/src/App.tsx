import { useEffect, lazy, Suspense } from "react";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch, useLocation } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
import Features from "./pages/Features";
import Pricing from "./pages/Pricing";
import About from "./pages/About";
import Resources from "./pages/Resources";
import Blog from "./pages/Blog";
import BlogPost from "./pages/BlogPost";
import Contact from "./pages/Contact";
import Legal from "./pages/Legal";
import Methodology from "./pages/Methodology";
import GettingStartedGuide from "./pages/GettingStartedGuide";
import SaasModelGuide from "./pages/SaasModelGuide";
import FinancialStatementsGuide from "./pages/FinancialStatementsGuide";
import Guides from "./pages/Guides";
import WhatsNew from "./pages/WhatsNew";
import { Loader2 } from "lucide-react";
import PWAInstallPrompt from "./components/PWAInstallPrompt";

// Lazy load admin pages
const AdminOverview = lazy(() => import("./pages/admin/AdminOverview"));
const MfaSetup = lazy(() => import("./pages/admin/MfaSetup"));
const MfaGate = lazy(() => import("./pages/admin/MfaGate"));
const UserManagement = lazy(() => import("./pages/admin/UserManagement"));
const PdfDownloadsAnalytics = lazy(() => import("./pages/admin/PdfDownloadsAnalytics"));
const ContactFormAnalytics = lazy(() => import("./pages/admin/ContactFormAnalytics"));
const AbTestingManagement = lazy(() => import("./pages/admin/AbTestingManagement"));
const ContentManager = lazy(() => import("./pages/admin/ContentManager"));
const NewsletterSubscribers = lazy(() => import("./pages/admin/NewsletterSubscribers"));
const ChangelogManager = lazy(() => import("./pages/admin/ChangelogManager"));
const AdminHelp = lazy(() => import("./pages/admin/AdminHelp"));
const AdminBlog = lazy(() => import("./pages/admin/AdminBlog"));

// Loading fallback for lazy-loaded admin pages
function AdminLoading() {
  return (
    <div className="flex items-center justify-center min-h-screen">
      <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
    </div>
  );
}

// Admin wrapper that applies MFA gate + layout
function AdminPage({ children }: { children: React.ReactNode }) {
  const AdminDashboardLayout = lazy(() => import("./components/AdminDashboardLayout"));
  return (
    <Suspense fallback={<AdminLoading />}>
      <AdminDashboardLayout>
        <MfaGate>
          {children}
        </MfaGate>
      </AdminDashboardLayout>
    </Suspense>
  );
}

// MFA setup page gets layout but no MFA gate (so user can set up MFA)
function AdminMfaPage() {
  const AdminDashboardLayout = lazy(() => import("./components/AdminDashboardLayout"));
  return (
    <Suspense fallback={<AdminLoading />}>
      <AdminDashboardLayout>
        <MfaSetup />
      </AdminDashboardLayout>
    </Suspense>
  );
}

// Scroll to top on route change
function ScrollToTop() {
  const [location] = useLocation();
  
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location]);
  
  return null;
}

function Router() {
  return (
    <>
      <ScrollToTop />
      <Switch>
        {/* Public pages */}
        <Route path="/" component={Home} />
        <Route path="/features" component={Features} />
        <Route path="/pricing" component={Pricing} />
        <Route path="/about" component={About} />
        <Route path="/resources" component={Resources} />
        <Route path="/blog" component={Blog} />
        <Route path="/blog/:slug" component={BlogPost} />
        <Route path="/contact" component={Contact} />
        <Route path="/methodology" component={Methodology} />
        <Route path="/guides" component={Guides} />
        <Route path="/guides/getting-started" component={GettingStartedGuide} />
        <Route path="/guides/saas-financial-model" component={SaasModelGuide} />
        <Route path="/guides/financial-statements" component={FinancialStatementsGuide} />
        <Route path="/whats-new" component={WhatsNew} />
        <Route path="/legal/privacy-policy" component={Legal} />
        <Route path="/legal/terms-of-service" component={Legal} />

        {/* Admin pages - MFA setup (no gate) */}
        <Route path="/admin/mfa">
          <Suspense fallback={<AdminLoading />}>
            <AdminMfaPage />
          </Suspense>
        </Route>

        {/* Admin pages - gated by MFA */}
        <Route path="/admin">
          <AdminPage><Suspense fallback={<AdminLoading />}><AdminOverview /></Suspense></AdminPage>
        </Route>
        <Route path="/admin/pdf-downloads">
          <AdminPage><Suspense fallback={<AdminLoading />}><PdfDownloadsAnalytics /></Suspense></AdminPage>
        </Route>
        <Route path="/admin/contact-forms">
          <AdminPage><Suspense fallback={<AdminLoading />}><ContactFormAnalytics /></Suspense></AdminPage>
        </Route>
        <Route path="/admin/newsletter">
          <AdminPage><Suspense fallback={<AdminLoading />}><NewsletterSubscribers /></Suspense></AdminPage>
        </Route>
        <Route path="/admin/ab-testing">
          <AdminPage><Suspense fallback={<AdminLoading />}><AbTestingManagement /></Suspense></AdminPage>
        </Route>
        <Route path="/admin/content">
          <AdminPage><Suspense fallback={<AdminLoading />}><ContentManager /></Suspense></AdminPage>
        </Route>
        <Route path="/admin/users">
          <AdminPage><Suspense fallback={<AdminLoading />}><UserManagement /></Suspense></AdminPage>
        </Route>
        <Route path="/admin/changelog">
          <AdminPage><Suspense fallback={<AdminLoading />}><ChangelogManager /></Suspense></AdminPage>
        </Route>
        <Route path="/admin/blog">
          <AdminPage><Suspense fallback={<AdminLoading />}><AdminBlog /></Suspense></AdminPage>
        </Route>
        <Route path="/admin/help">
          <AdminPage><Suspense fallback={<AdminLoading />}><AdminHelp /></Suspense></AdminPage>
        </Route>

        <Route path="/404" component={NotFound} />
        <Route component={NotFound} />
      </Switch>
    </>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <Toaster />
          <Router />
          <PWAInstallPrompt />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
