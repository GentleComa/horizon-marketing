import { logger } from "./logger";

export type NotificationPayload = {
  title: string;
  content: string;
};

/**
 * Sends a notification to the project owner.
 * Currently logs to console. Can be replaced with email/Slack integration.
 */
export async function notifyOwner(
  payload: NotificationPayload
): Promise<boolean> {
  if (!payload.title?.trim() || !payload.content?.trim()) {
    return false;
  }

  logger.info(
    { title: payload.title, content: payload.content },
    "[Notification]"
  );
  return true;
}
