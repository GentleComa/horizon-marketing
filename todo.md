# Reframing: Site = StartupAnthology.com (company homepage)

## Changes needed
- [x] Update constants.ts — remove external SA links, update site identity
- [x] Update Nav — brand as Startup Anthology site, Horizon as product section
- [x] Update Footer — remove external SA link (this IS SA), update copyright/branding
- [x] Update Home page — lead with SA mission, Horizon as flagship product
- [x] Update About page — about Startup Anthology the company, Horizon as product
- [x] Update Contact page — remove external SA references, this IS the SA site
- [x] Update Resources page — remove external SA references
- [x] Update Blog page — frame as SA blog
- [x] Create remaining pages: BlogArticle, Legal placeholders, Feature detail pages
- [x] Update App.tsx with all routes
- [x] Update index.html title/meta for StartupAnthology.com

## Pricing Discount Fix
- [ ] Change annual discount from 20% to 10% in Pricing page
- [ ] Update annual prices to reflect 10% discount (Pro: $22.50/mo, Premium: $45/mo)
- [ ] Update "Save 20%" badge to "Save 10%"

## Footer Logo Fix
- [ ] Fix footer logo display (currently showing white box instead of SA logo)
- [ ] Use the correct SA logo CDN URL from constants

## Background Color & Full Branding Update
- [ ] Change background color to pure white (#ffffff) for light mode
- [ ] Change background color to pure black (#000000) for dark mode
- [ ] Review and apply full Startup Anthology Canva branding kit colors
- [ ] Ensure all brand colors are consistent with SA brand guidelines

## SA Brand Kit Fonts (from Canva screenshot)
- [x] Title → Lato
- [x] Subtitle → Montserrat (italic)
- [x] Heading → League Spartan
- [x] Subheading → HK Grotesk (italic)
- [x] Caption → Montserrat
- [ ] Apply font system to site
- [ ] Update Google Fonts imports in index.html
- [ ] Update CSS font variables

## SEO Fixes for Homepage
- [ ] Add meta keywords tag
- [x] Update title to 30-60 characters (currently 28)
- [ ] Shorten description to 50-160 characters (currently 202)
- [ ] Add alt text to 2 missing images
- [x] Use document.title to set dynamic title

## Contact Page Email Update
- [ ] Change email from support@startupanthology.com to info@startupanthology.com

## Scroll-to-Top Navigation Fix
- [ ] Add useEffect hook to scroll to top on route changes
- [ ] Test all internal navigation links

## Favicon
- [ ] Use SA square logo as favicon source
- [ ] Add favicon.ico and favicon.png to public folder
- [ ] Update index.html with favicon link tags

## Forecaster Pro Addition
- [ ] Research Forecaster Pro on live Horizon site
- [ ] Add Forecaster Pro to Features page
- [ ] Update Pricing page with Forecaster Pro add-on details
- [ ] Add Forecaster Pro mentions to homepage if appropriate

## Formspree Contact Form Integration
- [ ] Update Contact.tsx to use Formspree endpoint
- [ ] Configure form to send to info@startupanthology.com
- [ ] Update form submission handler
- [ ] Test form submission

## Update Formspree Endpoint
- [ ] Change form action from xanykbvp to mwvnlypn (user's new endpoint)
- [ ] Test form submission

## Audience Messaging Update: Startup Employees First, Founders Second
- [ ] Audit Home page messaging
- [ ] Audit About page messaging
- [ ] Audit Features page messaging
- [ ] Audit Pricing page messaging
- [ ] Update hero copy to prioritize Startup Employees
- [ ] Update value propositions to address Startup Employees first
- [ ] Update CTAs to reflect primary audience
- [ ] Update testimonials/social proof if present
- [ ] Review all "founder" mentions and add "employee" context

## Email-Based PDF Download Gate
- [x] Create database schema for PDF downloads tracking
- [x] Create API endpoint for PDF download with email collection
- [x] Build download form UI on Methodology page
- [x] Test download flow and email tracking

## Methodology Page Navigation & SEO
- [x] Add link to Methodology page from Homepage (Health Score mention)
- [x] Add link to Methodology page from Features page (Health Score feature)
- [x] Add link to Methodology page from Pricing page (Premium methodology report)
- [x] Add link to Methodology page from About page (transparency mention)
- [x] Optimize Methodology page meta title and description
- [x] Add meta keywords for Methodology page
- [x] Add structured data markup for Methodology page

## Methodology PDF Redaction
- [x] Redact Industry Benchmark Ranges section to be more general
- [x] Redact Fallback Scoring Rules section to be less specific
- [x] Regenerate PDF with redacted content
- [x] Upload new PDF to CDN and update URL

## Fix PDF Redaction Issue
- [x] Investigate why downloaded PDF still has detailed content
- [x] Verify markdown source has correct redactions
- [x] Regenerate PDF with proper redactions
- [x] Update PDF URL in all locations
- [x] Test download to confirm redactions are applied

## Complete SEO Optimization for All Pages
- [x] Add dynamic document.title to Features page
- [x] Add dynamic document.title to Pricing page
- [x] Add dynamic document.title to Methodology page (uses Helmet)
- [x] Add dynamic document.title to About page
- [x] Add dynamic document.title to Resources page
- [x] Add dynamic document.title to Contact page
- [x] Add dynamic document.title to Blog page
- [x] Shorten homepage meta description to under 160 characters (117 chars)
- [x] Audit all pages for images missing alt text
- [x] Add alt text to all images on Home page (all images already have alt text)
- [x] Add alt text to all images on Features page (all images already have alt text)
- [x] Add alt text to all images on Pricing page (all images already have alt text)
- [x] Add alt text to all images on Methodology page (all images already have alt text)
- [x] Add alt text to all images on About page (all images already have alt text)
- [x] Add alt text to all images on Resources page (all images already have alt text)
- [x] Add alt text to all images on Contact page (all images already have alt text)
- [x] Add alt text to all images on Blog page (all images already have alt text)

## Security Audit - White Hat Testing
- [x] Audit authentication and authorization mechanisms (✅ GOOD - Manus OAuth properly implemented)
- [x] Review input validation and SQL injection vulnerabilities (✅ EXCELLENT - Drizzle ORM with parameterized queries)
- [x] Check for XSS (Cross-Site Scripting) vulnerabilities (✅ GOOD - React auto-escaping)
- [x] Test CSRF (Cross-Site Request Forgery) protection (⚠️ NOT IMPLEMENTED - needs fixing)
- [x] Examine API security and data exposure (✅ GOOD - no sensitive data exposed)
- [x] Review dependencies for known vulnerabilities (⚠️ 22 vulnerabilities found - needs fixing)
- [x] Test rate limiting and DoS protection (⚠️ NOT IMPLEMENTED - needs fixing)
- [x] Check for sensitive data exposure in client code (✅ GOOD - no leaks detected)
- [x] Review CORS configuration (✅ GOOD - properly configured)
- [x] Test session management security (✅ GOOD - secure cookies with httpOnly)
- [x] Check for insecure direct object references (✅ GOOD - no issues found)
- [x] Review error handling and information disclosure (✅ GOOD - no stack traces exposed)

## Security Fixes Required (From Audit)
- [x] CRITICAL: Implement rate limiting on all API endpoints
- [x] CRITICAL: Fix 22 dependency vulnerabilities (run pnpm audit fix)
- [x] HIGH: Add security headers (CSP, HSTS, X-Frame-Options) using Helmet
- [ ] HIGH: Implement CSRF protection for mutations (deferred - lower priority for tRPC)
- [x] HIGH: Add CAPTCHA to PDF download form
- [x] MEDIUM: Enhance input validation with length limits
- [ ] MEDIUM: Set up automated security scanning (Dependabot) (future enhancement)
- [ ] MEDIUM: Add database encryption for sensitive fields (future enhancement)

## Security Hardening Implementation
- [x] Install security dependencies (express-rate-limit, helmet, @hcaptcha/react-hcaptcha)
- [x] Fix dependency vulnerabilities with pnpm audit fix
- [x] Create rate limiter configuration file
- [x] Apply rate limiting to API endpoints
- [x] Add Helmet middleware for security headers
- [x] Configure CSP policy for Helmet
- [x] Enhance input validation with length limits and regex
- [x] Add hCaptcha to PDF download form (frontend)
- [x] Verify hCaptcha on backend
- [x] Test rate limiting functionality (via code review)
- [x] Test security headers (via Helmet configuration)
- [x] Test enhanced input validation (via Zod schemas)
- [x] Test CAPTCHA functionality (vitest + browser verification)

## Admin Dashboard - Analytics & A/B Testing
- [x] Design database schema for analytics (page views, sessions, conversions)
- [x] Design database schema for A/B testing (experiments, variants, assignments)
- [x] Create pageViews table for tracking page visits
- [x] Create experiments table for A/B test definitions
- [x] Create experimentVariants table for test variations
- [x] Create experimentAssignments table for user assignments
- [x] Create contactFormSubmissions table for contact form tracking
- [x] Build A/B testing middleware for variant assignment (utilities created)
- [x] Build page view tracking hook/component (usePageTracking hook)
- [x] Create admin dashboard layout with sidebar navigation
- [x] Build PDF downloads analytics page with charts
- [x] Build contact form analytics page with visualizations
- [x] Build A/B testing management interface
- [x] Build experiment creation form
- [x] Build experiment results dashboard
- [x] Implement page view tracking on all pages
- [x] Add conversion tracking to PDF downloads
- [x] Add conversion tracking to contact form submissions
- [x] Create admin-only route protection
- [x] Write tests for analytics tracking
- [x] Write tests for A/B testing framework
## Admin User Management & MFA
- [x] Add MFA columns to users table (mfaSecret, mfaEnabled, mfaVerifiedAt)
- [x] Install TOTP dependencies (otpauth, qrcode)
- [x] Build tRPC procedures for MFA setup (generate secret, verify code, enable/disable)
- [x] Build tRPC procedures for admin user management (list users, promote, demote)
- [x] Build MFA setup UI with QR code enrollment flow
- [x] Build MFA verification gate that blocks admin dashboard access until verified
- [x] Build admin user management page (list users, assign/remove admin role)
- [x] Write vitest tests for MFA and admin management
- [ ] Test full MFA enrollment and verification flow

## Phase 2 - Analytics, A/B Testing & Content Management
- [x] Build MFA verification gate for admin dashboard access
- [x] Build admin user management page (list, promote, demote users)
- [x] Wire admin routes and sidebar navigation for all admin pages
- [x] Build PDF downloads analytics page with interactive charts (trends, daily/weekly)
- [x] Build contact form analytics page with time-series visualizations
- [x] Build A/B testing management interface with experiment creation forms
- [x] Build variant performance comparison dashboards
- [x] Implement statistical significance calculations for A/B tests
- [x] Build admin content management system for updating website images
- [x] Build admin content management system for updating website text
- [x] Build admin content management for other website features
- [x] Add backend tRPC procedures for analytics data queries
- [x] Add backend tRPC procedures for content management CRUD
- [x] Write tests for all new features

## Admin Login Page (Manus OAuth)
- [x] Create admin login page with Manus OAuth login button
- [x] Handle unauthenticated users visiting /admin (show login prompt)
- [x] Handle non-admin users visiting /admin (show access denied with go home)
- [x] Update AdminDashboardLayout to show loading/login/denied states
- [x] Ensure footer admin link works for unauthenticated users
- [x] Test login flow for admin and non-admin users

## Contact Form Automation (Replace Formspree)
- [x] Update contactFormSubmissions schema with topic, priority, lead score fields
- [x] Build backend tRPC endpoint for contact form submission
- [x] Implement lead scoring logic (domain-based, topic-based, content-based)
- [x] Implement owner notification on new submission
- [x] Integrate Gmail auto-reply with branded HTML email (via contactAutomation.ts)
- [x] Integrate Slack notification to channel for team visibility (via SLACK_WEBHOOK_URL)
- [x] Integrate Google Calendar follow-up event for demo requests (flagged in automation)
- [x] Add hCaptcha spam protection to contact form
- [x] Update Contact page frontend (replaced Formspree, added topic dropdown, hCaptcha)
- [x] Update admin Contact Forms analytics page to show new fields
- [x] Write tests for contact form submission and automations (28 tests passing)
- [ ] Configure SLACK_WEBHOOK_URL for live Slack notifications
- [ ] Test Gmail auto-reply delivery in production
- [ ] Test Slack notification delivery in production
- [ ] Test Google Calendar event creation in production

- [ ] Add custom notification system to website

## Update: Contractor Business Model (Feb 27, 2026)
- [x] Add Contractor/Construction to BUSINESS_TYPES list in Home.tsx
- [x] Add Contractor to MODEL_CONTENT in Home.tsx (under Services tab)
- [x] Update "Eight business types" text to "Nine business types" in Home.tsx
- [x] Update "All 8 business types" in Pricing.tsx Pro features list
- [x] Update "All 8" in Pricing.tsx feature comparison table
- [x] Update FAQ answer about business types in Pricing.tsx
- [x] Update Features.tsx "8 tailored types" description
- [x] Update Methodology.tsx "8 business types" references (x3)
