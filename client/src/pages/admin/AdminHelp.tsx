import AdminDashboardLayout from "@/components/AdminDashboardLayout";
import { BRAND } from "@/lib/constants";
import { useState } from "react";
import { Card } from "@/components/ui/card";
import {
  HelpCircle, FlaskConical, Settings, Users, Newspaper,
  ChevronDown, ChevronRight, FileDown, Mail, BarChart3,
  Shield, Rss, BookOpen, AlertTriangle, CheckCircle2,
} from "lucide-react";

interface Section {
  id: string;
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  subtitle: string;
  content: React.ReactNode;
}

function Accordion({ title, children }: { title: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border border-border/60 rounded-lg overflow-hidden">
      <button
        className="w-full flex items-center justify-between px-4 py-3 text-left text-sm font-medium hover:bg-secondary/30 transition-colors"
        onClick={() => setOpen(!open)}
      >
        <span>{title}</span>
        {open ? <ChevronDown className="h-4 w-4 text-muted-foreground" /> : <ChevronRight className="h-4 w-4 text-muted-foreground" />}
      </button>
      {open && (
        <div className="px-4 pb-4 pt-1 text-sm text-muted-foreground space-y-2 border-t border-border/40">
          {children}
        </div>
      )}
    </div>
  );
}

function StepList({ steps }: { steps: string[] }) {
  return (
    <ol className="space-y-2 mt-2">
      {steps.map((step, i) => (
        <li key={i} className="flex items-start gap-3 text-sm">
          <span
            className="shrink-0 w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold text-white mt-0.5"
            style={{ backgroundColor: BRAND.gold }}
          >
            {i + 1}
          </span>
          <span className="text-foreground">{step}</span>
        </li>
      ))}
    </ol>
  );
}

function TipBox({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex gap-2 p-3 rounded-lg mt-3" style={{ backgroundColor: `${BRAND.gold}12` }}>
      <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" style={{ color: BRAND.gold }} />
      <p className="text-sm text-foreground">{children}</p>
    </div>
  );
}

function WarnBox({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex gap-2 p-3 rounded-lg mt-3 bg-destructive/10">
      <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-destructive" />
      <p className="text-sm text-foreground">{children}</p>
    </div>
  );
}

const SECTIONS: Section[] = [
  {
    id: "ab-testing",
    icon: FlaskConical,
    title: "A/B Testing",
    subtitle: "Run experiments to improve conversion rates and engagement",
    content: (
      <div className="space-y-6">
        <p className="text-sm text-muted-foreground leading-relaxed">
          A/B testing (also called split testing) lets you show different versions of a page element to different visitors and measure which version performs better. Use it to test headlines, CTAs, pricing copy, or any other element that affects conversions.
        </p>

        <div>
          <h4 className="text-sm font-semibold mb-3">How to Create an Experiment</h4>
          <StepList steps={[
            "Go to A/B Testing in the sidebar.",
            "Click 'New Experiment' and give it a descriptive name (e.g., 'Hero CTA Button Color').",
            "Set the page URL or route you want to test (e.g., '/' for the homepage).",
            "Define your variants. Variant A is always the control (current version). Add Variant B with your proposed change.",
            "Set the traffic split — 50/50 is standard for most tests.",
            "Set a conversion goal: PDF download, contact form submission, or page visit.",
            "Click 'Launch Experiment'. The system starts assigning visitors to variants automatically.",
          ]} />
        </div>

        <div>
          <h4 className="text-sm font-semibold mb-3">Reading Results</h4>
          <p className="text-sm text-muted-foreground">The experiment dashboard shows:</p>
          <ul className="mt-2 space-y-1 text-sm text-muted-foreground list-disc list-inside">
            <li><strong className="text-foreground">Conversion rate</strong> — percentage of visitors who completed the goal</li>
            <li><strong className="text-foreground">Statistical significance</strong> — confidence level that the result isn't random (aim for 95%+)</li>
            <li><strong className="text-foreground">Lift</strong> — percentage improvement of Variant B over Variant A</li>
            <li><strong className="text-foreground">Sample size</strong> — number of visitors in each variant</li>
          </ul>
          <TipBox>Don't stop a test early. Wait until you reach at least 95% statistical significance and a minimum of 100 conversions per variant before declaring a winner.</TipBox>
        </div>

        <div className="space-y-2">
          <Accordion title="How does visitor assignment work?">
            <p>Each visitor is assigned a variant on their first visit using a hashed user ID stored in a cookie. The same visitor always sees the same variant, ensuring a consistent experience. Assignments are recorded in the database for accurate reporting.</p>
          </Accordion>
          <Accordion title="Can I pause or stop an experiment?">
            <p>Yes. Click the experiment in the dashboard and use the Pause or Stop controls. Pausing keeps assignments intact so you can resume. Stopping ends the experiment and locks the results. Once stopped, an experiment cannot be restarted — create a new one instead.</p>
          </Accordion>
          <Accordion title="What makes a good A/B test?">
            <p>Test one thing at a time. If you change the headline AND the button color in Variant B, you won't know which change caused the result. Good candidates: hero headline, CTA button text, pricing page layout, form field count, and social proof placement.</p>
          </Accordion>
          <Accordion title="How long should I run a test?">
            <p>At minimum, two full business weeks to account for day-of-week traffic variation. For low-traffic pages, you may need 4–6 weeks to reach significance. The dashboard shows a projected end date based on current traffic volume.</p>
          </Accordion>
        </div>
      </div>
    ),
  },
  {
    id: "content",
    icon: Settings,
    title: "Content Management",
    subtitle: "Update website text, images, and page content without code deploys",
    content: (
      <div className="space-y-6">
        <p className="text-sm text-muted-foreground leading-relaxed">
          The Content Manager lets you update key website content — hero text, feature descriptions, testimonials, and images — directly from the admin dashboard. Changes go live immediately without a code deploy.
        </p>

        <div>
          <h4 className="text-sm font-semibold mb-3">Updating Text Content</h4>
          <StepList steps={[
            "Go to Content Manager in the sidebar.",
            "Select the page you want to edit from the dropdown (Home, Features, Pricing, etc.).",
            "Find the content block you want to change. Each block shows its current text and a field to enter the new version.",
            "Type your updated copy in the edit field.",
            "Click 'Save'. The change takes effect immediately on the live site.",
          ]} />
          <TipBox>The Content Manager tracks a history of changes. You can revert to any previous version by clicking the history icon next to a content block.</TipBox>
        </div>

        <div>
          <h4 className="text-sm font-semibold mb-3">Updating Images</h4>
          <StepList steps={[
            "In the Content Manager, switch to the 'Images' tab.",
            "Find the image slot you want to replace (e.g., 'Hero Dashboard Screenshot').",
            "Click 'Upload New Image' and select your file. Supported formats: PNG, JPG, WebP.",
            "The new image uploads to S3 and replaces the current one. The old image is kept in history.",
            "Preview the change in the preview panel on the right before confirming.",
          ]} />
          <WarnBox>Images used in the PWA manifest (app icons) cannot be changed here. Update those in the codebase under client/public/.</WarnBox>
        </div>

        <div>
          <h4 className="text-sm font-semibold mb-3">Managing the Changelog (What's New Page)</h4>
          <StepList steps={[
            "Go to Changelog in the sidebar.",
            "Click 'New Entry' to add a release note.",
            "Set the version number (e.g., v2.0), date, type (New / Improved / Fix), and description.",
            "Set status to 'Published' to make it visible on the What's New page, or 'Draft' to save without publishing.",
            "Use the eye icon on any entry to toggle its visibility without deleting it.",
          ]} />
        </div>

        <div className="space-y-2">
          <Accordion title="What content can I edit without a code deploy?">
            <p>Hero headlines and subheadings, feature descriptions, pricing plan names and descriptions, testimonials, FAQ answers, and any image on the site. Navigation labels, page routes, and structural layout changes still require a code deploy.</p>
          </Accordion>
          <Accordion title="How do I add a new blog post?">
            <p>Blog posts currently live in the codebase (BlogPost.tsx). To add a new article without a deploy, the blog would need to be migrated to a database-backed CMS. That's a planned future enhancement. For now, add new posts via a code change and checkpoint.</p>
          </Accordion>
          <Accordion title="Can I schedule content changes?">
            <p>Not yet. All content changes go live immediately when saved. Scheduled publishing is a planned future feature.</p>
          </Accordion>
        </div>
      </div>
    ),
  },
  {
    id: "users",
    icon: Users,
    title: "User Management",
    subtitle: "Manage admin access, roles, and newsletter subscribers",
    content: (
      <div className="space-y-6">
        <p className="text-sm text-muted-foreground leading-relaxed">
          The User Management section lets you view all registered users, promote or demote admin access, and manage newsletter subscribers. All authentication uses Manus OAuth — there are no passwords to manage.
        </p>

        <div>
          <h4 className="text-sm font-semibold mb-3">Promoting a User to Admin</h4>
          <StepList steps={[
            "Go to Users in the sidebar.",
            "Find the user in the table by name or email.",
            "Click the role badge next to their name (shows 'user').",
            "Select 'Admin' from the dropdown.",
            "Confirm the change. The user will have admin access on their next login.",
          ]} />
          <WarnBox>Only grant admin access to people you trust. Admins can view all analytics, manage content, run A/B tests, and promote other users. There is no undo for accidental promotions — you must manually demote the user.</WarnBox>
        </div>

        <div>
          <h4 className="text-sm font-semibold mb-3">Demoting an Admin</h4>
          <StepList steps={[
            "Go to Users in the sidebar.",
            "Find the admin user in the table.",
            "Click their 'admin' role badge.",
            "Select 'User' from the dropdown.",
            "Confirm. Their admin access is revoked immediately.",
          ]} />
          <TipBox>You cannot demote yourself. If you need to remove your own admin access, have another admin do it.</TipBox>
        </div>

        <div>
          <h4 className="text-sm font-semibold mb-3">Managing Newsletter Subscribers</h4>
          <StepList steps={[
            "Go to Newsletter in the sidebar.",
            "The dashboard shows total subscribers, confirmed count, and source breakdown.",
            "Use the search field to find a specific subscriber by email.",
            "Click 'Export CSV' to download the full subscriber list for use in email tools.",
            "To remove a subscriber, click the trash icon next to their row.",
          ]} />
        </div>

        <div>
          <h4 className="text-sm font-semibold mb-3">MFA (Multi-Factor Authentication)</h4>
          <StepList steps={[
            "Go to MFA Settings in the sidebar.",
            "Click 'Set Up MFA' and scan the QR code with an authenticator app (Google Authenticator, Authy, 1Password).",
            "Enter the 6-digit code from your app to confirm setup.",
            "MFA is now required every time you access the admin dashboard.",
            "To disable MFA, go to MFA Settings and click 'Disable'. You'll need to enter a valid code to confirm.",
          ]} />
          <TipBox>MFA is strongly recommended for all admin accounts. It prevents unauthorized access even if your Manus account credentials are compromised.</TipBox>
        </div>

        <div className="space-y-2">
          <Accordion title="How do users register on the site?">
            <p>Users authenticate via Manus OAuth. When a visitor clicks 'Sign In', they're redirected to the Manus login portal. On first login, a user record is automatically created in the database with the 'user' role. They cannot self-register as admin.</p>
          </Accordion>
          <Accordion title="Can I delete a user account?">
            <p>User deletion is not currently available in the UI to prevent accidental data loss. To delete a user, run a SQL query directly via the Database panel in the Manus Management UI: DELETE FROM users WHERE id = [user_id].</p>
          </Accordion>
          <Accordion title="What happens if an admin loses MFA access?">
            <p>If you lose access to your authenticator app, you'll need to disable MFA directly in the database. Connect via the Database panel and run: UPDATE users SET mfa_enabled = 0 WHERE id = [your_user_id]. Then re-enroll MFA from scratch.</p>
          </Accordion>
          <Accordion title="How do I see which admin performed which action?">
            <p>The current system does not have an audit log for admin actions. This is a planned future feature. For now, coordinate with your team to track who makes changes.</p>
          </Accordion>
        </div>
      </div>
    ),
  },
  {
    id: "analytics",
    icon: BarChart3,
    title: "Analytics",
    subtitle: "Understand traffic, downloads, and form submissions",
    content: (
      <div className="space-y-6">
        <p className="text-sm text-muted-foreground leading-relaxed">
          The analytics section gives you visibility into how visitors interact with the site — which pages they visit, how many download the Methodology PDF, and how many submit the contact form.
        </p>

        <div>
          <h4 className="text-sm font-semibold mb-3">PDF Downloads</h4>
          <p className="text-sm text-muted-foreground">The PDF Downloads page shows:</p>
          <ul className="mt-2 space-y-1 text-sm text-muted-foreground list-disc list-inside">
            <li>Total downloads over time with a daily trend chart</li>
            <li>Email addresses collected at download (gated form)</li>
            <li>Download source — which page the request came from</li>
            <li>hCaptcha pass/fail rate to identify bot traffic</li>
          </ul>
          <TipBox>Export the email list from PDF downloads to build a warm outreach list. These are high-intent visitors who engaged enough to request the report.</TipBox>
        </div>

        <div>
          <h4 className="text-sm font-semibold mb-3">Contact Form Submissions</h4>
          <p className="text-sm text-muted-foreground">The Contact Forms page shows:</p>
          <ul className="mt-2 space-y-1 text-sm text-muted-foreground list-disc list-inside">
            <li>All submissions with name, email, topic, and message</li>
            <li>Lead score (auto-calculated based on domain, topic, and message content)</li>
            <li>Priority flag for high-score leads</li>
            <li>Submission trend over time</li>
          </ul>
        </div>

        <div className="space-y-2">
          <Accordion title="How is lead score calculated?">
            <p>Lead score is a 0–100 number calculated automatically on submission. It factors in: email domain (business domains score higher than Gmail/Yahoo), topic selected (Demo Request scores highest), message length (longer messages indicate more intent), and whether the message contains specific keywords like "pricing", "team", or "enterprise".</p>
          </Accordion>
          <Accordion title="Where does page view data come from?">
            <p>Page views are tracked via a lightweight client-side hook (usePageTracking) that fires on each route change. Data is stored in the pageViews table. No third-party analytics scripts are used — all data stays in your database.</p>
          </Accordion>
          <Accordion title="Can I export analytics data?">
            <p>CSV export is available on the PDF Downloads and Newsletter pages. For full database exports, use the Database panel in the Manus Management UI to run SQL queries and download results.</p>
          </Accordion>
        </div>
      </div>
    ),
  },
  {
    id: "security",
    icon: Shield,
    title: "Security",
    subtitle: "Rate limiting, CAPTCHA, security headers, and best practices",
    content: (
      <div className="space-y-6">
        <p className="text-sm text-muted-foreground leading-relaxed">
          The site has several security layers in place. This section documents what's active and what to watch for.
        </p>

        <div>
          <h4 className="text-sm font-semibold mb-3">Active Security Measures</h4>
          <ul className="space-y-2 text-sm text-muted-foreground list-disc list-inside">
            <li><strong className="text-foreground">Rate limiting</strong> — API endpoints are rate-limited to prevent abuse and brute-force attacks</li>
            <li><strong className="text-foreground">hCaptcha</strong> — PDF download form requires CAPTCHA verification to block bots</li>
            <li><strong className="text-foreground">Security headers</strong> — Helmet middleware sets CSP, HSTS, X-Frame-Options, and other headers</li>
            <li><strong className="text-foreground">Parameterized queries</strong> — Drizzle ORM prevents SQL injection by default</li>
            <li><strong className="text-foreground">HttpOnly cookies</strong> — Session cookies are not accessible to JavaScript</li>
            <li><strong className="text-foreground">Manus OAuth</strong> — No passwords stored; authentication delegated to Manus</li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-semibold mb-3">What to Monitor</h4>
          <ul className="space-y-2 text-sm text-muted-foreground list-disc list-inside">
            <li>Unusual spikes in PDF download attempts (may indicate bot activity)</li>
            <li>Contact form submissions with very low lead scores (often spam)</li>
            <li>Failed hCaptcha attempts in the PDF download analytics</li>
          </ul>
          <WarnBox>If you see a sudden spike in API errors or rate limit hits, check the server logs via the Manus Management UI. Persistent attacks should be reported to Manus support.</WarnBox>
        </div>

        <div className="space-y-2">
          <Accordion title="How do I rotate the JWT secret?">
            <p>Go to Settings → Secrets in the Manus Management UI and update the JWT_SECRET value. All existing sessions will be invalidated immediately — logged-in users will need to re-authenticate. Do this during low-traffic hours.</p>
          </Accordion>
          <Accordion title="How do I update the hCaptcha keys?">
            <p>Go to Settings → Secrets and update VITE_HCAPTCHA_SITE_KEY (frontend) and HCAPTCHA_SECRET_KEY (backend). Get new keys from hcaptcha.com. Both keys must be updated together — mismatched keys will break the PDF download form.</p>
          </Accordion>
        </div>
      </div>
    ),
  },
  {
    id: "newsletter",
    icon: Rss,
    title: "Newsletter & RSS",
    subtitle: "Manage email subscribers and the blog RSS feed",
    content: (
      <div className="space-y-6">
        <p className="text-sm text-muted-foreground leading-relaxed">
          The newsletter system captures email addresses from the blog subscribe form. The RSS feed at /feed.xml is auto-generated from the blog post data in the codebase.
        </p>

        <div>
          <h4 className="text-sm font-semibold mb-3">Newsletter Subscribers</h4>
          <StepList steps={[
            "Go to Newsletter in the sidebar to view all subscribers.",
            "Use the Export CSV button to download the list for use in Mailchimp, ConvertKit, or any email platform.",
            "The 'Source' column shows where the subscriber signed up (blog form, etc.).",
            "The 'Confirmed' column shows whether the email has been verified (currently all auto-confirmed).",
          ]} />
          <TipBox>When you're ready to send your first newsletter, export the CSV and import it into your email platform. Segment by source to personalize the first message.</TipBox>
        </div>

        <div>
          <h4 className="text-sm font-semibold mb-3">RSS Feed</h4>
          <p className="text-sm text-muted-foreground">The RSS feed lives at <code className="text-xs bg-secondary px-1 py-0.5 rounded">/feed.xml</code> and is generated server-side from the blog post data. It updates automatically when new posts are added to BlogPost.tsx.</p>
          <p className="text-sm text-muted-foreground mt-2">To submit the feed to RSS directories:</p>
          <ul className="mt-2 space-y-1 text-sm text-muted-foreground list-disc list-inside">
            <li>Feedly: feedly.com/i/subscription/feed/https://startupanthology.com/feed.xml</li>
            <li>Google Discover: submit via Google Search Console</li>
            <li>Substack Reader: readers can add the URL manually</li>
          </ul>
        </div>

        <div className="space-y-2">
          <Accordion title="Can I add a double opt-in confirmation email?">
            <p>Not currently. Subscribers are added directly to the database without an email confirmation step. Adding double opt-in would require an email sending integration (e.g., SendGrid or Resend) and a confirmation token flow. This is a planned future enhancement.</p>
          </Accordion>
          <Accordion title="How do I unsubscribe someone manually?">
            <p>Go to Newsletter in the sidebar, find the subscriber, and click the trash icon. This removes them from the database. There is no soft-delete or unsubscribe status — deletion is permanent.</p>
          </Accordion>
        </div>
      </div>
    ),
  },
];

export default function AdminHelp() {
  const [activeSection, setActiveSection] = useState<string>("ab-testing");
  const current = SECTIONS.find((s) => s.id === activeSection) ?? SECTIONS[0];
  const Icon = current.icon;

  return (
    <AdminDashboardLayout>
      <div className="p-6 max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <HelpCircle className="h-6 w-6" style={{ color: BRAND.gold }} />
          <div>
            <h1 className="text-2xl font-bold">Help & Documentation</h1>
            <p className="text-sm text-muted-foreground">How to use every feature in the admin dashboard</p>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-[220px_1fr]">
          {/* Sidebar nav */}
          <div className="space-y-1">
            {SECTIONS.map((s) => {
              const SIcon = s.icon;
              const isActive = s.id === activeSection;
              return (
                <button
                  key={s.id}
                  onClick={() => setActiveSection(s.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-left transition-colors ${
                    isActive
                      ? "font-medium text-foreground"
                      : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"
                  }`}
                  style={isActive ? { backgroundColor: `${BRAND.gold}15` } : undefined}
                >
                  <SIcon className={`h-4 w-4 shrink-0 ${isActive ? "" : "text-muted-foreground"}`} />
                  {s.title}
                </button>
              );
            })}

            {/* Quick links */}
            <div className="pt-4 mt-4 border-t border-border/40">
              <p className="text-xs font-medium text-muted-foreground px-3 mb-2 uppercase tracking-wider">Quick Links</p>
              <a
                href="/admin"
                className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-muted-foreground hover:text-foreground hover:bg-secondary/50 transition-colors"
              >
                <BarChart3 className="h-4 w-4 shrink-0" />
                Dashboard Overview
              </a>
              <a
                href="/admin/ab-testing"
                className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-muted-foreground hover:text-foreground hover:bg-secondary/50 transition-colors"
              >
                <FlaskConical className="h-4 w-4 shrink-0" />
                A/B Testing
              </a>
              <a
                href="/admin/changelog"
                className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-muted-foreground hover:text-foreground hover:bg-secondary/50 transition-colors"
              >
                <Newspaper className="h-4 w-4 shrink-0" />
                Changelog Manager
              </a>
              <a
                href="/whats-new"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-muted-foreground hover:text-foreground hover:bg-secondary/50 transition-colors"
              >
                <BookOpen className="h-4 w-4 shrink-0" />
                View What's New Page
              </a>
            </div>
          </div>

          {/* Content area */}
          <Card className="p-6 border-border/60">
            <div className="flex items-start gap-4 mb-6 pb-6 border-b border-border/40">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                style={{ backgroundColor: `${BRAND.gold}15` }}
              >
                <Icon className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-xl font-bold">{current.title}</h2>
                <p className="text-sm text-muted-foreground mt-0.5">{current.subtitle}</p>
              </div>
            </div>
            {current.content}
          </Card>
        </div>
      </div>
    </AdminDashboardLayout>
  );
}
