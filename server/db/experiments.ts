import { eq } from "drizzle-orm";
import { getDb } from "./connection";
import { logger } from "../_core/logger";

/**
 * Get or create experiment assignment for a session
 */
export async function getOrCreateExperimentAssignment(data: {
  experimentId: number;
  variantId: number;
  sessionId: string;
  userId?: string;
}) {
  const db = await getDb();
  if (!db) {
    logger.warn(
      "[Database] Cannot get/create experiment assignment: database not available"
    );
    return null;
  }

  try {
    const { experimentAssignments } = await import("../../drizzle/schema");

    const { and } = await import("drizzle-orm");
    const existing = await db
      .select()
      .from(experimentAssignments)
      .where(
        and(
          eq(experimentAssignments.sessionId, data.sessionId),
          eq(experimentAssignments.experimentId, data.experimentId)
        )
      )
      .limit(1);

    if (existing.length > 0) {
      return existing[0];
    }

    const result = await db
      .insert(experimentAssignments)
      .values({
        experimentId: data.experimentId,
        variantId: data.variantId,
        sessionId: data.sessionId,
        userId: data.userId ?? null,
      })
      .returning();

    return result[0];
  } catch (error) {
    logger.error(
      { err: error },
      "[Database] Failed to get/create experiment assignment"
    );
    throw error;
  }
}

/**
 * Mark experiment assignment as converted
 */
export async function markExperimentConversion(
  sessionId: string,
  experimentId: number
) {
  const db = await getDb();
  if (!db) {
    logger.warn("[Database] Cannot mark conversion: database not available");
    return null;
  }

  try {
    const { experimentAssignments } = await import("../../drizzle/schema");
    const { and } = await import("drizzle-orm");
    const result = await db
      .update(experimentAssignments)
      .set({
        converted: true,
        convertedAt: new Date(),
      })
      .where(
        and(
          eq(experimentAssignments.sessionId, sessionId),
          eq(experimentAssignments.experimentId, experimentId)
        )
      );
    return result;
  } catch (error) {
    logger.error({ err: error }, "[Database] Failed to mark conversion");
    throw error;
  }
}

/**
 * List all experiments with their variants
 */
export async function listExperiments() {
  const db = await getDb();
  if (!db) return [];
  try {
    const { experiments, experimentVariants, experimentAssignments } =
      await import("../../drizzle/schema");
    const { desc } = await import("drizzle-orm");

    const exps = await db
      .select()
      .from(experiments)
      .orderBy(desc(experiments.createdAt));

    const result = await Promise.all(
      exps.map(async exp => {
        const variants = await db
          .select()
          .from(experimentVariants)
          .where(eq(experimentVariants.experimentId, exp.id));

        const variantsWithStats = await Promise.all(
          variants.map(async v => {
            const assignments = await db
              .select()
              .from(experimentAssignments)
              .where(eq(experimentAssignments.variantId, v.id));
            const visitors = assignments.length;
            const conversions = assignments.filter(
              a => a.converted === true
            ).length;
            return { ...v, visitors, conversions };
          })
        );

        return { ...exp, variants: variantsWithStats };
      })
    );

    return result;
  } catch (error) {
    logger.error({ err: error }, "[Database] Failed to list experiments");
    return [];
  }
}

/**
 * Create a new experiment with two variants
 */
export async function createExperiment(data: {
  name: string;
  page: string;
  variantAName: string;
  variantBName: string;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  try {
    const { experiments, experimentVariants } = await import(
      "../../drizzle/schema"
    );

    const [inserted] = await db
      .insert(experiments)
      .values({
        name: data.name,
        page: data.page,
        status: "running",
      })
      .returning({ id: experiments.id });

    const experimentId = inserted.id;

    await db.insert(experimentVariants).values([
      {
        experimentId,
        name: data.variantAName,
        config: JSON.stringify({ variant: "A" }),
        trafficWeight: 50,
        isControl: true,
      },
      {
        experimentId,
        name: data.variantBName,
        config: JSON.stringify({ variant: "B" }),
        trafficWeight: 50,
        isControl: false,
      },
    ]);

    return { id: experimentId };
  } catch (error) {
    logger.error({ err: error }, "[Database] Failed to create experiment");
    throw error;
  }
}

/**
 * Toggle experiment status (draft/running/paused/completed)
 */
export async function toggleExperimentStatus(
  id: number,
  status: "draft" | "running" | "paused" | "completed"
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  try {
    const { experiments } = await import("../../drizzle/schema");
    await db
      .update(experiments)
      .set({ status, updatedAt: new Date() })
      .where(eq(experiments.id, id));
    return { success: true };
  } catch (error) {
    logger.error({ err: error }, "[Database] Failed to toggle experiment");
    throw error;
  }
}

/**
 * Delete an experiment and its variants/assignments
 */
export async function deleteExperiment(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  try {
    const { experiments, experimentVariants, experimentAssignments } =
      await import("../../drizzle/schema");
    await db
      .delete(experimentAssignments)
      .where(eq(experimentAssignments.experimentId, id));
    await db
      .delete(experimentVariants)
      .where(eq(experimentVariants.experimentId, id));
    await db.delete(experiments).where(eq(experiments.id, id));
    return { success: true };
  } catch (error) {
    logger.error({ err: error }, "[Database] Failed to delete experiment");
    throw error;
  }
}
