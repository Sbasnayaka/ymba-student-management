import { prisma } from "./prisma";

export async function logAuditEvent({
  actorId,
  action,
  targetType,
  targetId,
  metadata,
  ipAddress,
}: {
  actorId?: string | null;
  action: string;
  targetType?: string;
  targetId?: string;
  metadata?: Record<string, unknown>;
  ipAddress?: string;
}) {
  try {
    await prisma.auditLog.create({
      data: {
        actorId: actorId || null,
        action,
        targetType,
        targetId,
        metadata: metadata ? JSON.parse(JSON.stringify(metadata)) : undefined,
        ipAddress,
      },
    });
  } catch (error) {
    console.error("Failed to write audit log:", error);
    // We do not throw here to prevent audit log failures from breaking the main application flow
  }
}