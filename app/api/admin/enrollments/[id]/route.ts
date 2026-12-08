import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyAccessToken } from "@/lib/auth/tokens";
import { getAccessToken } from "@/lib/auth/cookies";
import { success, error, handleApiError } from "@/lib/api-response";
import { logAuditEvent } from "@/lib/audit";

async function requireAdmin() {
  const token = await getAccessToken();
  if (!token) return null;
  const payload = await verifyAccessToken(token);
  if (!payload || payload.role !== "ADMIN") return null;
  return payload;
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const admin = await requireAdmin();
    if (!admin) return error("FORBIDDEN", "Admin access required", 403);

    const { id } = await params;
    const enrollment = await prisma.enrollment.findUnique({ where: { id } });
    if (!enrollment) return error("NOT_FOUND", "Enrollment not found", 404);

    await prisma.enrollment.delete({ where: { id } });

    await logAuditEvent({
      actorId: admin.sub,
      action: "ENROLLMENT_REMOVED",
      targetType: "Enrollment",
      targetId: id,
    });

    return success({ ok: true });
  } catch (err) {
    return handleApiError(err);
  }
}