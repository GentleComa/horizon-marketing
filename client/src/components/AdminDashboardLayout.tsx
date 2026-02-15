import { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { 
  BarChart3, 
  FileDown, 
  Mail, 
  FlaskConical,
  Home,
  LogOut,
  Menu,
  X
} from "lucide-react";
import { useState } from "react";
import { BRAND } from "@/lib/constants";

interface AdminDashboardLayoutProps {
  children: ReactNode;
}

export default function AdminDashboardLayout({ children }: AdminDashboardLayoutProps) {
  const { user, logout } = useAuth();
  const [location] = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Check if user is admin
  if (!user || user.role !== "admin") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center space-y-4">
          <h1 className="text-2xl font-bold">Access Denied</h1>
          <p className="text-muted-foreground">You need admin privileges to access this page.</p>
          <Link href="/">
            <Button>Go Home</Button>
          </Link>
        </div>
      </div>
    );
  }

  const navItems = [
    { href: "/admin", icon: BarChart3, label: "Overview" },
    { href: "/admin/pdf-downloads", icon: FileDown, label: "PDF Downloads" },
    { href: "/admin/contact-forms", icon: Mail, label: "Contact Forms" },
    { href: "/admin/ab-testing", icon: FlaskConical, label: "A/B Testing" },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Mobile header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-50 bg-card border-b border-border px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <img 
            src="https://files.manuscdn.com/user_upload_by_module/session_file/310519663348395478/xMAcqDsYLelxJDsQ.png"
            alt="Startup Anthology Logo"
            className="h-8 w-auto"
          />
          <span className="font-semibold">Admin</span>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setSidebarOpen(!sidebarOpen)}
        >
          {sidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </Button>
      </div>

      {/* Sidebar */}
      <aside
        className={`fixed top-0 left-0 bottom-0 w-64 bg-card border-r border-border z-40 transition-transform duration-300 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        } lg:translate-x-0`}
      >
        <div className="p-6 border-b border-border">
          <div className="flex items-center gap-3">
            <img 
              src="https://files.manuscdn.com/user_upload_by_module/session_file/310519663348395478/xMAcqDsYLelxJDsQ.png"
              alt="Startup Anthology Logo"
              className="h-10 w-auto"
            />
            <div>
              <h2 className="font-bold text-lg">Admin Dashboard</h2>
              <p className="text-xs text-muted-foreground">Horizon Analytics</p>
            </div>
          </div>
        </div>

        <nav className="p-4 space-y-2">
          {navItems.map((item) => {
            const isActive = location === item.href;
            return (
              <Link key={item.href} href={item.href}>
                <button
                  onClick={() => setSidebarOpen(false)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? "text-white shadow-md"
                      : "text-muted-foreground hover:text-foreground hover:bg-secondary"
                  }`}
                  style={isActive ? { backgroundColor: BRAND.gold } : undefined}
                >
                  <item.icon className="h-5 w-5" />
                  {item.label}
                </button>
              </Link>
            );
          })}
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
        <div className="p-6 lg:p-8">
          {children}
        </div>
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
