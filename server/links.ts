import type { Express } from "express";
import { logger } from "./_core/logger";

export function registerLinksRoute(app: Express): void {
  app.get("/go/:slug", async (req, res) => {
    const { slug } = req.params;
    try {
      const { getShortLinkBySlug, incrementShortLinkClicks } = await import(
        "./db"
      );
      const link = await getShortLinkBySlug(slug);
      if (!link) {
        res.sendStatus(404);
        return;
      }
      // Fire-and-forget click counter — do not await
      void incrementShortLinkClicks(link.id);
      res.redirect(302, link.destination);
    } catch (err) {
      logger.error({ err }, "[Links] Failed to resolve /go/:slug");
      res.sendStatus(404);
    }
  });
}
