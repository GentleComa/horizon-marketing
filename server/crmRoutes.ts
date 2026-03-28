import type express from "express";
import { getDb } from "./db";
import { contactFormSubmissions } from "../drizzle/schema";
import { gt, desc } from "drizzle-orm";

function verifyCrmApiKey(req: express.Request, res: express.Response): boolean {
  const apiKey = process.env.CRM_API_KEY;
  if (!apiKey) {
    res.status(503).json({ error: "CRM API not configured" });
    return false;
  }
  if (req.headers["x-crm-api-key"] !== apiKey) {
    res.status(401).json({ error: "Invalid API key" });
    return false;
  }
  return true;
}

export function registerCrmRoutes(app: express.Express) {
  // GET /api/crm/contacts — returns contact form submissions for CRM sync
  // Supports ?since=ISO_TIMESTAMP for incremental sync
  app.get("/api/crm/contacts", async (req, res) => {
    try {
      if (!verifyCrmApiKey(req, res)) return;

      const db = await getDb();
      if (!db) {
        res.status(503).json({ error: "Database unavailable" });
        return;
      }

      const since = req.query.since as string | undefined;

      let rows;
      if (since) {
        const sinceDate = new Date(since);
        if (isNaN(sinceDate.getTime())) {
          res.status(400).json({ error: "Invalid since parameter" });
          return;
        }
        rows = await db
          .select({
            id: contactFormSubmissions.id,
            name: contactFormSubmissions.name,
            email: contactFormSubmissions.email,
            message: contactFormSubmissions.message,
            topic: contactFormSubmissions.topic,
            company: contactFormSubmissions.company,
            phone: contactFormSubmissions.phone,
            leadScore: contactFormSubmissions.leadScore,
            priority: contactFormSubmissions.priority,
            status: contactFormSubmissions.status,
            submittedAt: contactFormSubmissions.submittedAt,
          })
          .from(contactFormSubmissions)
          .where(gt(contactFormSubmissions.submittedAt, sinceDate))
          .orderBy(desc(contactFormSubmissions.submittedAt));
      } else {
        rows = await db
          .select({
            id: contactFormSubmissions.id,
            name: contactFormSubmissions.name,
            email: contactFormSubmissions.email,
            message: contactFormSubmissions.message,
            topic: contactFormSubmissions.topic,
            company: contactFormSubmissions.company,
            phone: contactFormSubmissions.phone,
            leadScore: contactFormSubmissions.leadScore,
            priority: contactFormSubmissions.priority,
            status: contactFormSubmissions.status,
            submittedAt: contactFormSubmissions.submittedAt,
          })
          .from(contactFormSubmissions)
          .orderBy(desc(contactFormSubmissions.submittedAt));
      }

      res.json(rows);
    } catch (err) {
      console.error("[CRM] GET /api/crm/contacts error:", err);
      res.status(500).json({ error: "Internal server error" });
    }
  });
}
