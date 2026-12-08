export const dynamic = "force-dynamic";

import { prisma } from "@/lib/prisma";
import { verifyAccessToken } from "@/lib/auth/tokens";
import { getAccessToken } from "@/lib/auth/cookies";
import { success, error, handleApiError } from "@/lib/api-response";

export async function GET() {
  try {
    const token = await getAccessToken();
    if (!token) return error("UNAUTHORIZED", "Not authenticated", 401);
    
    const payload = await verifyAccessToken(token);
    if (!payload || payload.role !== "STUDENT") return error("FORBIDDEN", "Student access required", 403);

    const enrollments = await prisma.enrollment.findMany({
      where: { student: { userId: payload.sub } },
      include: { course: true },
      orderBy: { enrolledAt: "desc" }
    });

    return success(enrollments);
  } catch (err) {
    return handleApiError(err);
  }
}
