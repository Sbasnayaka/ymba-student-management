export const dynamic = "force-dynamic";

import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { createCourseSchema } from "@/lib/validations/course";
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

export async function GET(req: NextRequest) {
  try {
    const admin = await requireAdmin();
    if (!admin) return error("FORBIDDEN", "Admin access required", 403);

    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const search = searchParams.get("search") || "";
    const skip = (page - 1) * limit;

    const where = search
      ? {
          OR: [
            { code: { contains: search, mode: "insensitive" as const } },
            { title: { contains: search, mode: "insensitive" as const } },
          ],
        }
      : {};

    const [courses, total] = await Promise.all([
      prisma.course.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
        include: { _count: { select: { enrollments: true } } }, // Get enrolment count
      }),
      prisma.course.count({ where }),
    ]);

    return success({
      data: courses,
      meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    const admin = await requireAdmin();
    if (!admin) return error("FORBIDDEN", "Admin access required", 403);

    const body = await req.json();
    const data = createCourseSchema.parse(body);

    const existingCourse = await prisma.course.findUnique({ where: { code: data.code } });
    if (existingCourse) return error("CODE_EXISTS", "A course with this code already exists", 409);

    const newCourse = await prisma.course.create({ data });

    await logAuditEvent({
      actorId: admin.sub,
      action: "COURSE_CREATED",
      targetType: "Course",
      targetId: newCourse.id,
    });

    return success(newCourse, 201);
  } catch (err) {
    return handleApiError(err);
  }
}
