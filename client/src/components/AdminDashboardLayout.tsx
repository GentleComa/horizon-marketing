import { ReactNode, useState } from "react";
import { Helmet } from "react-helmet-async";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  BarChart3,
  Home,
  LogOut,
  Menu,
  X,
  Shield,
  Lock,
  Loader2,
  ShieldAlert,
  Rss,
  Newspaper,
  Mail,
  FlaskConical,
  LayoutTemplate,
  Link2,
} from "lucide-react";
import { BRAND } from "@/lib/constants";
import { LoginDialog } from "@/components/LoginDialog";

interface AdminDashboardLayoutProps {
  children: ReactNode;
}

export default function AdminDashboardLayout({
  children,
}: AdminDashboardLayoutProps) {
  const { user, loading, logout } = useAuth();

  const noindexHelmet = (
    <Helmet>
      <meta name="robots" content="noindex, nofollow" />
    </Helmet>
  );
  const [location] = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);

  // ─── Loading state ───
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        {noindexHelmet}
        <div className="text-center space-y-4">
          <Loader2
            className="h-10 w-10 animate-spin mx-auto"
            style={{ color: BRAND.gold }}
          />
          <p className="text-muted-foreground text-sm">
            Checking authentication...
          </p>
        </div>
      </div>
    );
  }

  // ─── Not logged in — show admin login prompt ───
  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background px-4">
        {noindexHelmet}
        <Card className="w-full max-w-md p-8 space-y-6 shadow-lg border-border/60">
          <div className="flex flex-col items-center text-center space-y-4">
            <div
              className="w-14 h-14 rounded-full flex items-center justify-center"
              style={{ backgroundColor: `${BRAND.gold}15` }}
            >
              <Lock className="h-7 w-7" style={{ color: BRAND.gold }} />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight">
                Admin Dashboard
              </h1>
              <p className="text-muted-foreground mt-2 text-sm leading-relaxed">
                Sign in with your account to access the Startup Anthology admin
                dashboard. Only authorized administrators can access this area.
              </p>
            </div>
          </div>

          <Button
            className="w-full text-white font-medium py-5"
            style={{ backgroundColor: BRAND.gold }}
            onClick={() => setLoginOpen(true)}
          >
            Sign In to Continue
          </Button>

          <div className="border-t border-border pt-4 text-center">
            <Link href="/">
              <Button
                variant="ghost"
                size="sm"
                className="text-muted-foreground hover:text-foreground"
              >
                <Home className="mr-2 h-4 w-4" />
                Back to Website
              </Button>
            </Link>
          </div>
        </Card>
        <LoginDialog open={loginOpen} onOpenChange={setLoginOpen} />
      </div>
    );
  }

  // ─── Logged in but not admin — show access denied ───
  if (user.role !== "admin") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background px-4">
        {noindexHelmet}
        <Card className="w-full max-w-md p-8 space-y-6 shadow-lg border-border/60">
          <div className="flex flex-col items-center text-center space-y-4">
            <div className="w-14 h-14 rounded-full bg-destructive/10 flex items-center justify-center">
              <ShieldAlert className="h-7 w-7 text-destructive" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight">
                Access Denied
              </h1>
              <p className="text-muted-foreground mt-2 text-sm leading-relaxed">
                Your account does not have administrator privileges. Contact an
                existing admin to request access.
              </p>
            </div>
            <div className="bg-secondary/50 rounded-lg px-4 py-3 w-full">
              <p className="text-xs text-muted-foreground">Signed in as</p>
              <p className="text-sm font-medium mt-0.5">
                {user.name || user.email || "Unknown User"}
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <Link href="/">
              <Button className="w-full" variant="outline">
                <Home className="mr-2 h-4 w-4" />
                Go to Homepage
              </Button>
            </Link>
            <Button
              variant="ghost"
              className="w-full text-muted-foreground"
              onClick={() => logout()}
            >
              <LogOut className="mr-2 h-4 w-4" />
              Sign Out & Try Another Account
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  // ─── Authorized admin — show dashboard ───
  const navItems = [
    {
      href: "/admin",
      icon: BarChart3,
      label: "Overview",
      section: "Dashboard",
    },
    {
      href: "/admin/experiments",
      icon: FlaskConical,
      label: "A/B Experiments",
      section: "Dashboard",
    },
    {
      href: "/admin/mfa",
      icon: Shield,
      label: "MFA Settings",
      section: "Security",
    },
    {
      href: "/admin/contacts",
      icon: Mail,
      label: "Contact Forms",
      section: "Content",
    },
    {
      href: "/admin/changelog",
      icon: Newspaper,
      label: "Changelog",
      section: "Content",
    },
    { href: "/admin/blog", icon: Rss, label: "Blog CMS", section: "Content" },
    {
      href: "/admin/content",
      icon: LayoutTemplate,
      label: "Page Content",
      section: "Content",
    },
    {
      href: "/admin/links",
      icon: Link2,
      label: "UTM Links",
      section: "Content",
    },
  ];

  // Group nav items by section
  const sections = navItems.reduce(
    (acc, item) => {
      if (!acc[item.section]) acc[item.section] = [];
      acc[item.section].push(item);
      return acc;
    },
    {} as Record<string, typeof navItems>
  );

  return (
    <div className="min-h-screen bg-background">
      {noindexHelmet}
      {/* Mobile header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-50 bg-card border-b border-border px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="font-semibold">Admin</span>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setSidebarOpen(!sidebarOpen)}
        >
          {sidebarOpen ? (
            <X className="h-5 w-5" />
          ) : (
            <Menu className="h-5 w-5" />
          )}
        </Button>
      </div>

      {/* Sidebar */}
      <aside
        className={`fixed top-0 left-0 bottom-0 w-64 bg-card border-r border-border z-40 transition-transform duration-300 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        } lg:translate-x-0`}
      >
        <div className="p-6 border-b border-border">
          <div>
            <h2 className="font-bold text-lg">Admin Dashboard</h2>
            <p className="text-xs text-muted-foreground">Startup Anthology</p>
          </div>
        </div>

        {/* User info */}
        <div className="px-6 py-3 border-b border-border/50 bg-secondary/20">
          <p className="text-xs text-muted-foreground">Signed in as</p>
          <p className="text-sm font-medium truncate">
            {user.name || user.email || "Admin"}
          </p>
        </div>

        <nav
          className="p-4 space-y-1 overflow-y-auto"
          style={{ maxHeight: "calc(100vh - 250px)" }}
        >
          {Object.entries(sections).map(([section, items]) => (
            <div key={section} className="mb-4">
              <p className="px-4 py-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground/60">
                {section}
              </p>
              {items.map(item => {
                const isActive = location === item.href;
                return (
                  <Link key={item.href} href={item.href}>
                    <button
                      onClick={() => setSidebarOpen(false)}
                      className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                        isActive
                          ? "text-white shadow-md"
                          : "text-muted-foreground hover:text-foreground hover:bg-secondary"
                      }`}
                      style={
                        isActive ? { backgroundColor: BRAND.gold } : undefined
                      }
                    >
                      <item.icon className="h-4 w-4" />
                      {item.label}
                    </button>
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-border">
          <Link href="/">
            <Button variant="outline" className="w-full mb-2" size="sm">
              <Home className="mr-2 h-4 w-4" />
              Back to Website
            </Button>
          </Link>
          <Button
            variant="ghost"
            className="w-full"
            size="sm"
            onClick={() => logout()}
          >
            <LogOut className="mr-2 h-4 w-4" />
            Logout
          </Button>
        </div>
      </aside>

      {/* Main content */}
      <main className="lg:ml-64 pt-16 lg:pt-0 min-h-screen">
        <div className="p-6 lg:p-8">{children}</div>
      </main>

      {/* Overlay for mobile */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  );
}
