export const dynamic = "force-dynamic";

import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { createEnrollmentSchema } from "@/lib/validations/enrollment";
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
    const courseId = searchParams.get("courseId");
    const studentId = searchParams.get("studentId");
    const skip = (page - 1) * limit;

    const where: any = {};
    if (courseId) where.courseId = courseId;
    if (studentId) where.studentId = studentId;

    const [enrollments, total] = await Promise.all([
      prisma.enrollment.findMany({
        where,
        skip,
        take: limit,
        orderBy: { enrolledAt: "desc" },
        include: {
          student: { include: { user: { select: { email: true } } } },
          course: { select: { code: true, title: true } },
        },
      }),
      prisma.enrollment.count({ where }),
    ]);

    return success({
      data: enrollments,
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
    const { studentId, courseId } = createEnrollmentSchema.parse(body);

    // 1. Check if course exists and get capacity
    const course = await prisma.course.findUnique({
      where: { id: courseId },
      include: { _count: { select: { enrollments: true } } },
    });
    if (!course) return error("NOT_FOUND", "Course not found", 404);

    // 2. Check capacity
    if (course._count.enrollments >= course.capacity) {
      return error("CAPACITY_REACHED", "This course is already at full capacity", 400);
    }

    // 3. Check for existing enrollment (Prisma will also catch this, but we check for a cleaner error)
    const existing = await prisma.enrollment.findUnique({
      where: { studentId_courseId: { studentId, courseId } },
    });
    if (existing) {
      return error("ALREADY_ENROLLED", "Student is already enrolled in this course", 409);
    }

    // 4. Create enrollment
    const enrollment = await prisma.enrollment.create({
      data: { studentId, courseId },
      include: {
        student: true,
        course: true,
      },
    });

    await logAuditEvent({
      actorId: admin.sub,
      action: "ENROLLMENT_CREATED",
      targetType: "Enrollment",
      targetId: enrollment.id,
      metadata: { studentId, courseId },
    });

    return success(enrollment, 201);
  } catch (err: any) {
    // Catch Prisma unique constraint violation just in case of race condition
    if (err.code === 'P2002') {
      return error("ALREADY_ENROLLED", "Student is already enrolled in this course", 409);
    }
    return handleApiError(err);
  }
}
