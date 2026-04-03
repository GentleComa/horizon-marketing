// Assembler — imports all domain routers and re-exports the same appRouter shape.
// The exported interface is identical so the rest of the app is unaffected.
// See server/routers/ for the domain router files.
import { router } from "./_core/trpc";
import { systemRouter } from "./_core/systemRouter";
import { authRouter } from "./routers/auth.router";
import { mfaRouter } from "./routers/mfa.router";
import { pdfRouter } from "./routers/pdf.router";
import { analyticsRouter } from "./routers/analytics.router";
import { changelogRouter } from "./routers/changelog.router";
import { blogRouter } from "./routers/blog.router";
import { newsletterRouter } from "./routers/newsletter.router";
import { adminRouter } from "./routers/admin.router";
import { siteContentRouter } from "./routers/sitecontent.router";
import { linksRouter } from "./routers/links.router";

export const appRouter = router({
  system: systemRouter,
  auth: authRouter,
  mfa: mfaRouter,
  pdf: pdfRouter,
  analytics: analyticsRouter,
  changelog: changelogRouter,
  blog: blogRouter,
  newsletter: newsletterRouter,
  admin: adminRouter,
  siteContent: siteContentRouter,
  links: linksRouter,
});

export type AppRouter = typeof appRouter;
