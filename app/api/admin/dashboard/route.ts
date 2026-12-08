export const dynamic = "force-dynamic";

import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyAccessToken } from "@/lib/auth/tokens";
import { getAccessToken } from "@/lib/auth/cookies";
import { success, error, handleApiError } from "@/lib/api-response";

export async function GET(req: NextRequest) {
  try {
    const token = await getAccessToken();
    if (!token) return error("UNAUTHORIZED", "Not authenticated", 401);

    const payload = await verifyAccessToken(token);
    if (!payload || payload.role !== "ADMIN") {
      return error("FORBIDDEN", "Admin access required", 403);
    }

    const [totalStudents, totalCourses, totalEnrollments] = await Promise.all([
      prisma.student.count(),
      prisma.course.count(),
      prisma.enrollment.count(),
    ]);

    return success({
      totalStudents,
      totalCourses,
      totalEnrollments,
    });
  } catch (err) {
    return handleApiError(err);
  }
}
