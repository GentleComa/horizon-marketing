import { useEffect, lazy, Suspense } from "react";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch, useLocation } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import { Loader2 } from "lucide-react";
import { usePageTracking } from "@/hooks/usePageTracking";

// Lazy load public pages
const Home = lazy(() => import("./pages/Home"));
const Features = lazy(() => import("./pages/Features"));
const Pricing = lazy(() => import("./pages/Pricing"));
const About = lazy(() => import("./pages/About"));
const Resources = lazy(() => import("./pages/Resources"));
const Blog = lazy(() => import("./pages/Blog"));
const BlogPost = lazy(() => import("./pages/BlogPost"));
const Contact = lazy(() => import("./pages/Contact"));
const Legal = lazy(() => import("./pages/Legal"));
const Methodology = lazy(() => import("./pages/Methodology"));
const GettingStartedGuide = lazy(() => import("./pages/GettingStartedGuide"));
const SaasModelGuide = lazy(() => import("./pages/SaasModelGuide"));
const FinancialStatementsGuide = lazy(
  () => import("./pages/FinancialStatementsGuide")
);
const Guides = lazy(() => import("./pages/Guides"));
const WhatsNew = lazy(() => import("./pages/WhatsNew"));
const Demo = lazy(() => import("./pages/Demo"));
const ResetPassword = lazy(() => import("./pages/ResetPassword"));
const BrandGuide = lazy(() => import("./pages/BrandGuide"));

// Lazy load admin pages
const AdminOverview = lazy(() => import("./pages/admin/AdminOverview"));
const MfaSetup = lazy(() => import("./pages/admin/MfaSetup"));
const MfaGate = lazy(() => import("./pages/admin/MfaGate"));
const ChangelogManager = lazy(() => import("./pages/admin/ChangelogManager"));
const BlogPostList = lazy(() => import("./pages/admin/blog/BlogPostList"));
const BlogPostEditor = lazy(() => import("./pages/admin/blog/BlogPostEditor"));
const ContactSubmissions = lazy(
  () => import("./pages/admin/ContactSubmissions")
);
const Experiments = lazy(() => import("./pages/admin/Experiments"));
const ContentEditor = lazy(() => import("./pages/admin/ContentEditor"));
const AdminLinks = lazy(() => import("./pages/admin/AdminLinks"));
const AdminDashboardLayout = lazy(
  () => import("./components/AdminDashboardLayout")
);

// Shared loading fallback
function PageLoading() {
  return (
    <div className="flex items-center justify-center min-h-screen">
      <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
    </div>
  );
}

const AdminLoading = PageLoading;

// Admin wrapper that applies MFA gate + layout
function AdminPage({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<AdminLoading />}>
      <AdminDashboardLayout>
        <MfaGate>{children}</MfaGate>
      </AdminDashboardLayout>
    </Suspense>
  );
}

// MFA setup page gets layout but no MFA gate (so user can set up MFA)
function AdminMfaPage() {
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
  usePageTracking();
  return (
    <>
      <ScrollToTop />
      <Suspense fallback={<PageLoading />}>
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
          <Route
            path="/guides/getting-started"
            component={GettingStartedGuide}
          />
          <Route
            path="/guides/saas-financial-model"
            component={SaasModelGuide}
          />
          <Route
            path="/guides/financial-statements"
            component={FinancialStatementsGuide}
          />
          <Route path="/whats-new" component={WhatsNew} />
          <Route path="/demo" component={Demo} />
          <Route path="/reset-password" component={ResetPassword} />
          <Route path="/brand" component={BrandGuide} />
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
            <AdminPage>
              <Suspense fallback={<AdminLoading />}>
                <AdminOverview />
              </Suspense>
            </AdminPage>
          </Route>
          <Route path="/admin/changelog">
            <AdminPage>
              <Suspense fallback={<AdminLoading />}>
                <ChangelogManager />
              </Suspense>
            </AdminPage>
          </Route>
          {/* Blog CMS — specific routes before general */}
          <Route path="/admin/blog/new">
            <AdminPage>
              <Suspense fallback={<AdminLoading />}>
                <BlogPostEditor />
              </Suspense>
            </AdminPage>
          </Route>
          <Route path="/admin/blog/:id/edit">
            <AdminPage>
              <Suspense fallback={<AdminLoading />}>
                <BlogPostEditor />
              </Suspense>
            </AdminPage>
          </Route>
          <Route path="/admin/blog">
            <AdminPage>
              <Suspense fallback={<AdminLoading />}>
                <BlogPostList />
              </Suspense>
            </AdminPage>
          </Route>
          <Route path="/admin/contacts">
            <AdminPage>
              <Suspense fallback={<AdminLoading />}>
                <ContactSubmissions />
              </Suspense>
            </AdminPage>
          </Route>
          <Route path="/admin/experiments">
            <AdminPage>
              <Suspense fallback={<AdminLoading />}>
                <Experiments />
              </Suspense>
            </AdminPage>
          </Route>
          <Route path="/admin/content">
            <AdminPage>
              <Suspense fallback={<AdminLoading />}>
                <ContentEditor />
              </Suspense>
            </AdminPage>
          </Route>
          <Route path="/admin/links">
            <AdminPage>
              <Suspense fallback={<AdminLoading />}>
                <AdminLinks />
              </Suspense>
            </AdminPage>
          </Route>

          <Route path="/404" component={NotFound} />
          <Route component={NotFound} />
        </Switch>
      </Suspense>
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
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
