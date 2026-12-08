export const dynamic = "force-dynamic";

import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyAccessToken } from "@/lib/auth/tokens";
import { getAccessToken } from "@/lib/auth/cookies";
import { error, handleApiError } from "@/lib/api-response";
import { generateCsv } from "@/lib/csv";

export async function GET(req: NextRequest) {
  try {
    const token = await getAccessToken();
    if (!token) return error("UNAUTHORIZED", "Not authenticated", 401);
    
    const payload = await verifyAccessToken(token);
    if (!payload || payload.role !== "ADMIN") return error("FORBIDDEN", "Admin access required", 403);

    const courses = await prisma.course.findMany({
      include: { _count: { select: { enrollments: true } } },
      orderBy: { code: 'asc' }
    });

    const headers = ["Code", "Title", "Credits", "Capacity", "Current Enrollments", "Status"];
    const rows = courses.map(c => [
      c.code,
      c.title,
      c.credits,
      c.capacity,
      c._count.enrollments,
      c.isActive ? "Active" : "Inactive"
    ]);

    const csv = generateCsv(headers, rows);

    return new Response(csv, {
      headers: {
        "Content-Type": "text/csv",
        "Content-Disposition": `attachment; filename="courses_${new Date().toISOString().split('T')[0]}.csv"`
      }
    });
  } catch (err) {
    return handleApiError(err);
  }
}
