import "dotenv/config";
import express from "express";
import { createServer } from "http";
import net from "net";
import helmet from "helmet";
import pinoHttp from "pino-http";
import { createExpressMiddleware } from "@trpc/server/adapters/express";
import { registerRssRoute } from "../rss";
import { registerLinksRoute } from "../links";
import { registerSitemapRoute } from "../sitemap";
import { registerCrmRoutes } from "../crmRoutes";
import { registerBlogSeoRoute } from "../blogSeo";
import { appRouter } from "../routers";
import { createContext } from "./context";
import { serveStatic, setupVite } from "./vite";
import { apiLimiter, strictLimiter } from "./rateLimiter";
import { logger } from "./logger";

function isPortAvailable(port: number): Promise<boolean> {
  return new Promise(resolve => {
    const server = net.createServer();
    server.listen(port, () => {
      server.close(() => resolve(true));
    });
    server.on("error", () => resolve(false));
  });
}

async function findAvailablePort(startPort: number = 3000): Promise<number> {
  for (let port = startPort; port < startPort + 20; port++) {
    if (await isPortAvailable(port)) {
      return port;
    }
  }
  throw new Error(`No available port found starting from ${startPort}`);
}

async function startServer() {
  const app = express();
  const server = createServer(app);

  // Trust proxy - required for rate limiting behind reverse proxy
  app.set("trust proxy", 1);

  // HTTP request logging
  app.use(pinoHttp({ logger }));

  // Security headers with Helmet
  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: [
            "'self'",
            ...(process.env.NODE_ENV !== "production"
              ? ["'unsafe-inline'"]
              : []),
            "https://formspree.io",
            "https://fonts.googleapis.com",
            "https://js.hcaptcha.com",
            "https://*.hcaptcha.com",
          ],
          styleSrc: [
            "'self'",
            "'unsafe-inline'",
            "https://fonts.googleapis.com",
            "https://hcaptcha.com",
            "https://*.hcaptcha.com",
          ],
          fontSrc: ["'self'", "https://fonts.gstatic.com"],
          imgSrc: ["'self'", "data:", "https:"],
          connectSrc: [
            "'self'",
            "https://formspree.io",
            "https://hcaptcha.com",
            "https://*.hcaptcha.com",
            process.env.NODE_ENV === "development" ? "ws://localhost:*" : "",
            process.env.NODE_ENV === "development" ? "ws://*:*" : "",
          ].filter(Boolean),
          frameSrc: [
            "https://hcaptcha.com",
            "https://*.hcaptcha.com",
            "https://horizon.startupanthology.com",
          ],
          objectSrc: ["'none'"],
          upgradeInsecureRequests:
            process.env.NODE_ENV === "production" ? [] : null,
        },
      },
      hsts: {
        maxAge: 31536000,
        includeSubDomains: true,
        preload: true,
      },
      frameguard: {
        action: "deny",
      },
      xssFilter: true,
      noSniff: true,
      referrerPolicy: {
        policy: "strict-origin-when-cross-origin",
      },
    })
  );

  // Body parser
  app.use(express.json({ limit: "1mb" }));
  app.use(express.urlencoded({ limit: "1mb", extended: true }));

  // Beacon endpoint for time-on-page (called by sendBeacon on page unload — no tRPC)
  app.post("/api/analytics/time-on-page", async (req, res) => {
    try {
      const { pageViewId, timeOnPage } = req.body as {
        pageViewId: number;
        timeOnPage: number;
      };
      if (
        typeof pageViewId === "number" &&
        typeof timeOnPage === "number" &&
        timeOnPage >= 0
      ) {
        const { updatePageViewTime } = await import("../db");
        await updatePageViewTime(pageViewId, timeOnPage);
      }
    } catch {
      // Fire-and-forget — never let this crash the server
    }
    res.sendStatus(204);
  });

  // Short link redirects — must come before static file serving
  registerLinksRoute(app);

  // Blog page HTML with server-rendered SEO tags for crawlers
  registerBlogSeoRoute(app as any);

  // RSS feed
  registerRssRoute(app as any);

  // XML sitemap (dynamic — includes blog posts)
  registerSitemapRoute(app as any);

  // CRM data export (server-to-server, API key auth)
  registerCrmRoutes(app as any);

  // tRPC API with rate limiting
  // apiLimiter: 100 req/15min (all tRPC traffic)
  // strictLimiter: 5 req/hour (auth.* and pdf.requestDownload only — not applied globally)
  const strictProcedureFilter: express.RequestHandler = (req, res, next) => {
    const path = req.path.slice(1); // "/auth.login" → "auth.login"
    const sensitiveRoutes = [
      "auth.login",
      "auth.register",
      "auth.forgotPassword",
      "auth.resetPassword",
      "pdf.requestDownload",
    ];
    if (sensitiveRoutes.some(r => path === r || path.startsWith(r + "?"))) {
      return strictLimiter(req, res, next);
    }
    next();
  };

  app.use(
    "/api/trpc",
    apiLimiter,
    strictProcedureFilter,
    createExpressMiddleware({
      router: appRouter,
      createContext,
    })
  );

  // development mode uses Vite, production mode uses static files
  if (process.env.NODE_ENV === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }

  const preferredPort = parseInt(process.env.PORT || "3000");
  const port = await findAvailablePort(preferredPort);

  if (port !== preferredPort) {
    logger.info(`Port ${preferredPort} is busy, using port ${port} instead`);
  }

  server.listen(port, () => {
    logger.info(`Server running on http://localhost:${port}/`);
  });

  // Auto-publish scheduled posts every 60 seconds
  setInterval(async () => {
    try {
      const { publishScheduledPosts } = await import("../db");
      await publishScheduledPosts();
    } catch (err) {
      logger.error({ err }, "[Scheduler] Failed to publish scheduled posts");
    }
  }, 60_000);
}

startServer().catch(err => logger.error({ err }, "Failed to start server"));
