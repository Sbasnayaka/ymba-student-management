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

    const students = await prisma.student.findMany({
      include: { user: { select: { email: true, status: true } } },
      orderBy: { studentNumber: 'asc' }
    });

    const headers = ["Student Number", "First Name", "Last Name", "Email", "Phone", "Status", "Enrolled At"];
    const rows = students.map(s => [
      s.studentNumber,
      s.firstName,
      s.lastName,
      s.user.email,
      s.phone,
      s.user.status,
      s.enrollmentDate.toISOString().split('T')[0]
    ]);

    const csv = generateCsv(headers, rows);

    return new Response(csv, {
      headers: {
        "Content-Type": "text/csv",
        "Content-Disposition": `attachment; filename="students_${new Date().toISOString().split('T')[0]}.csv"`
      }
    });
  } catch (err) {
    return handleApiError(err);
  }
}
