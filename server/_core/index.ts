import "dotenv/config";
import express from "express";
import { createServer } from "http";
import net from "net";
import helmet from "helmet";
import { createExpressMiddleware } from "@trpc/server/adapters/express";
import { registerOAuthRoutes } from "./oauth";
import { registerRssRoute } from "../rss";
import { appRouter } from "../routers";
import { createContext } from "./context";
import { serveStatic, setupVite } from "./vite";
import { apiLimiter, authLimiter } from "./rateLimiter";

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
  app.set('trust proxy', 1);
  
  // Security headers with Helmet
  app.use(helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: [
          "'self'",
          "'unsafe-inline'", // Required for Vite HMR and inline scripts
          "https://formspree.io",
          "https://fonts.googleapis.com",
          "https://js.hcaptcha.com",
          "https://*.hcaptcha.com",
        ],
        styleSrc: [
          "'self'",
          "'unsafe-inline'", // Required for styled components and Tailwind
          "https://fonts.googleapis.com",
          "https://hcaptcha.com",
          "https://*.hcaptcha.com",
        ],
        fontSrc: [
          "'self'",
          "https://fonts.gstatic.com",
        ],
        imgSrc: [
          "'self'",
          "data:",
          "https:",
          "https://files.manuscdn.com",
        ],
        connectSrc: [
          "'self'",
          "https://formspree.io",
          "https://api.manus.im",
          "https://hcaptcha.com",
          "https://*.hcaptcha.com",
          process.env.NODE_ENV === 'development' ? 'ws://localhost:*' : '',
          process.env.NODE_ENV === 'development' ? 'ws://*:*' : '',
        ].filter(Boolean),
        frameSrc: [
          "https://hcaptcha.com",
          "https://*.hcaptcha.com",
        ],
        objectSrc: ["'none'"],
        upgradeInsecureRequests: process.env.NODE_ENV === 'production' ? [] : null,
      },
    },
    hsts: {
      maxAge: 31536000, // 1 year
      includeSubDomains: true,
      preload: true,
    },
    frameguard: {
      action: 'deny', // Prevent clickjacking
    },
    xssFilter: true,
    noSniff: true,
    referrerPolicy: {
      policy: 'strict-origin-when-cross-origin',
    },
  }));
  
  // Body parser — 1mb is sufficient for a marketing site (no file uploads via JSON)
  app.use(express.json({ limit: "1mb" }));
  app.use(express.urlencoded({ limit: "1mb", extended: true }));
  // OAuth callback under /api/oauth/callback with rate limiting
  app.use('/api/oauth', authLimiter);
  registerOAuthRoutes(app);
  // RSS feed
  registerRssRoute(app as any);
  
  // tRPC API with rate limiting
  app.use(
    "/api/trpc",
    apiLimiter,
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
    console.log(`Port ${preferredPort} is busy, using port ${port} instead`);
  }

  server.listen(port, () => {
    console.log(`Server running on http://localhost:${port}/`);
  });
}

startServer().catch(console.error);
