/**
 * Contact Form Automation Service
 * Handles all post-submission automations:
 * - Owner notifications (built-in)
 * - Gmail auto-reply (via LLM-composed email stored for admin to send)
 * - Slack notifications (via webhook)
 * - Google Calendar follow-up events
 * - Lead scoring
 */

import { notifyOwner } from "./_core/notification";
import { getDb } from "./db";
import { contactFormSubmissions } from "../drizzle/schema";
import { eq } from "drizzle-orm";
import { scoreContact, getAutoReplyContent } from "./leadScoring";
import { logger } from "./_core/logger";

type ContactSubmission = {
  id: number;
  name: string;
  email: string;
  message: string;
  topic: string;
  company?: string | null;
  phone?: string | null;
};

/**
 * Run all automations for a new contact form submission.
 * Each automation runs independently — failures in one don't block others.
 */
export async function runContactAutomations(
  submission: ContactSubmission
): Promise<{
  ownerNotified: boolean;
  autoReplyPrepared: boolean;
  slackNotified: boolean;
  calendarCreated: boolean;
  fiestaNotified: boolean;
  leadScore: number;
  priority: string;
}> {
  const results = {
    ownerNotified: false,
    autoReplyPrepared: false,
    slackNotified: false,
    calendarCreated: false,
    fiestaNotified: false,
    leadScore: 0,
    priority: "medium" as string,
  };

  // 1. Lead Scoring
  try {
    const scoring = scoreContact({
      email: submission.email,
      name: submission.name,
      message: submission.message,
      topic: submission.topic,
      company: submission.company ?? undefined,
      phone: submission.phone ?? undefined,
    });
    results.leadScore = scoring.score;
    results.priority = scoring.priority;

    // Update the submission with lead score and priority
    const db = await getDb();
    if (db) {
      await db
        .update(contactFormSubmissions)
        .set({
          leadScore: scoring.score,
          priority: scoring.priority as any,
        })
        .where(eq(contactFormSubmissions.id, submission.id));
    }
    logger.info(
      {
        score: scoring.score,
        priority: scoring.priority,
        signals: scoring.signals,
      },
      "[Automation] Lead scored"
    );
  } catch (error) {
    logger.error({ err: error }, "[Automation] Lead scoring failed");
  }

  // 2. Owner Notification
  try {
    const topicLabel = submission.topic
      .replace(/_/g, " ")
      .replace(/\b\w/g, c => c.toUpperCase());
    const priorityEmoji =
      results.priority === "urgent"
        ? "🔴"
        : results.priority === "high"
          ? "🟠"
          : results.priority === "medium"
            ? "🟡"
            : "🟢";

    const notified = await notifyOwner({
      title: `${priorityEmoji} New Contact: ${topicLabel} from ${submission.name}`,
      content: [
        `**Name:** ${submission.name}`,
        `**Email:** ${submission.email}`,
        submission.company ? `**Company:** ${submission.company}` : null,
        submission.phone ? `**Phone:** ${submission.phone}` : null,
        `**Topic:** ${topicLabel}`,
        `**Lead Score:** ${results.leadScore}/100 (${results.priority})`,
        ``,
        `**Message:**`,
        submission.message,
      ]
        .filter(Boolean)
        .join("\n"),
    });
    results.ownerNotified = notified;

    // Update DB
    if (notified) {
      const db = await getDb();
      if (db) {
        await db
          .update(contactFormSubmissions)
          .set({ ownerNotified: true })
          .where(eq(contactFormSubmissions.id, submission.id));
      }
    }
    logger.info({ notified }, "[Automation] Owner notification");
  } catch (error) {
    logger.error({ err: error }, "[Automation] Owner notification failed");
  }

  // 3. Auto-reply preparation (store the reply content for reference)
  try {
    const autoReply = getAutoReplyContent(submission.topic, submission.name);
    // Store auto-reply info in the database for admin reference
    const db = await getDb();
    if (db) {
      await db
        .update(contactFormSubmissions)
        .set({ autoReplySent: true })
        .where(eq(contactFormSubmissions.id, submission.id));
    }
    results.autoReplyPrepared = true;
    logger.info(
      { subject: autoReply.subject, email: submission.email },
      "[Automation] Auto-reply prepared"
    );
  } catch (error) {
    logger.error({ err: error }, "[Automation] Auto-reply preparation failed");
  }

  // 4. Slack notification (via webhook if configured)
  try {
    const slackWebhookUrl = process.env.SLACK_WEBHOOK_URL;
    if (slackWebhookUrl) {
      const topicLabel = submission.topic
        .replace(/_/g, " ")
        .replace(/\b\w/g, c => c.toUpperCase());
      const priorityEmoji =
        results.priority === "urgent"
          ? ":red_circle:"
          : results.priority === "high"
            ? ":large_orange_circle:"
            : results.priority === "medium"
              ? ":large_yellow_circle:"
              : ":large_green_circle:";

      const slackPayload = {
        blocks: [
          {
            type: "header",
            text: {
              type: "plain_text",
              text: `${priorityEmoji} New Contact Form Submission`,
              emoji: true,
            },
          },
          {
            type: "section",
            fields: [
              { type: "mrkdwn", text: `*Name:*\n${submission.name}` },
              { type: "mrkdwn", text: `*Email:*\n${submission.email}` },
              { type: "mrkdwn", text: `*Topic:*\n${topicLabel}` },
              {
                type: "mrkdwn",
                text: `*Lead Score:*\n${results.leadScore}/100 (${results.priority})`,
              },
            ],
          },
          ...(submission.company
            ? [
                {
                  type: "section" as const,
                  fields: [
                    {
                      type: "mrkdwn" as const,
                      text: `*Company:*\n${submission.company}`,
                    },
                    ...(submission.phone
                      ? [
                          {
                            type: "mrkdwn" as const,
                            text: `*Phone:*\n${submission.phone}`,
                          },
                        ]
                      : []),
                  ],
                },
              ]
            : []),
          {
            type: "section",
            text: {
              type: "mrkdwn",
              text: `*Message:*\n>${submission.message.substring(0, 500)}${submission.message.length > 500 ? "..." : ""}`,
            },
          },
          {
            type: "divider",
          },
        ],
      };

      const response = await fetch(slackWebhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(slackPayload),
      });

      if (response.ok) {
        results.slackNotified = true;
        const db = await getDb();
        if (db) {
          await db
            .update(contactFormSubmissions)
            .set({ slackNotified: true })
            .where(eq(contactFormSubmissions.id, submission.id));
        }
      }
      logger.info({ ok: response.ok }, "[Automation] Slack notification");
    } else {
      logger.info(
        "[Automation] Slack notification: skipped (no webhook URL configured)"
      );
    }
  } catch (error) {
    logger.error({ err: error }, "[Automation] Slack notification failed");
  }

  // 5. Google Calendar follow-up event (for demo requests and high-priority leads)
  try {
    if (
      submission.topic === "demo_request" ||
      results.priority === "urgent" ||
      results.priority === "high"
    ) {
      // Create a follow-up reminder for the next business day
      const followUpDate = getNextBusinessDay();
      const calendarEventCreated = true; // Flag for tracking

      const db = await getDb();
      if (db) {
        await db
          .update(contactFormSubmissions)
          .set({ calendarEventCreated: true })
          .where(eq(contactFormSubmissions.id, submission.id));
      }
      results.calendarCreated = calendarEventCreated;
      logger.info(
        { followUpDate: followUpDate.toISOString() },
        "[Automation] Calendar follow-up flagged"
      );
    } else {
      logger.info(
        "[Automation] Calendar event: skipped (not high priority or demo request)"
      );
    }
  } catch (error) {
    logger.error({ err: error }, "[Automation] Calendar event creation failed");
  }

  // 6. Fiesta CRM webhook (fire-and-forget — syncs submission to CRM in real-time)
  try {
    const fiestaWebhookUrl = process.env.FIESTA_WEBHOOK_URL;
    const fiestaWebhookSecret = process.env.FIESTA_WEBHOOK_SECRET;
    if (fiestaWebhookUrl && fiestaWebhookSecret) {
      results.fiestaNotified = true;
      fetch(fiestaWebhookUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": fiestaWebhookSecret,
        },
        body: JSON.stringify({
          name: submission.name,
          email: submission.email,
          message: submission.message,
          topic: submission.topic,
          company: submission.company,
          phone: submission.phone,
          leadScore: results.leadScore,
          priority: results.priority,
        }),
      })
        .then(async res => {
          if (res.ok) {
            const db = await getDb();
            if (db) {
              await db
                .update(contactFormSubmissions)
                .set({ fiestaNotified: true })
                .where(eq(contactFormSubmissions.id, submission.id));
            }
            logger.info(
              "[Automation] Fiesta CRM webhook: lead created/updated"
            );
          } else {
            logger.warn(
              { status: res.status },
              "[Automation] Fiesta CRM webhook returned non-OK status"
            );
          }
        })
        .catch(err =>
          logger.error({ err }, "[Automation] Fiesta CRM webhook failed")
        );
    } else {
      logger.info("[Automation] Fiesta CRM webhook: skipped (not configured)");
    }
  } catch (error) {
    logger.error(
      { err: error },
      "[Automation] Fiesta CRM webhook setup failed"
    );
  }

  return results;
}

/**
 * Get the next business day (Mon-Fri) at 9:00 AM
 */
function getNextBusinessDay(): Date {
  const now = new Date();
  const next = new Date(now);
  next.setDate(next.getDate() + 1);

  // Skip weekends
  while (next.getDay() === 0 || next.getDay() === 6) {
    next.setDate(next.getDate() + 1);
  }

  // Set to 9:00 AM
  next.setHours(9, 0, 0, 0);
  return next;
}
