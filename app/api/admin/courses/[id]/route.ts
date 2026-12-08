import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { updateCourseSchema } from "@/lib/validations/course";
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

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const admin = await requireAdmin();
    if (!admin) return error("FORBIDDEN", "Admin access required", 403);

    const { id } = await params;
    const course = await prisma.course.findUnique({
      where: { id },
      include: { enrollments: { include: { student: true } } },
    });

    if (!course) return error("NOT_FOUND", "Course not found", 404);
    return success(course);
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const admin = await requireAdmin();
    if (!admin) return error("FORBIDDEN", "Admin access required", 403);

    const { id } = await params;
    const body = await req.json();
    const data = updateCourseSchema.parse(body);

    const existingCourse = await prisma.course.findUnique({ where: { id } });
    if (!existingCourse) return error("NOT_FOUND", "Course not found", 404);

    const updatedCourse = await prisma.course.update({
      where: { id },
      data,
    });

    await logAuditEvent({
      actorId: admin.sub,
      action: "COURSE_UPDATED",
      targetType: "Course",
      targetId: id,
    });

    return success(updatedCourse);
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const admin = await requireAdmin();
    if (!admin) return error("FORBIDDEN", "Admin access required", 403);

    const { id } = await params;
    const course = await prisma.course.findUnique({ where: { id } });
    if (!course) return error("NOT_FOUND", "Course not found", 404);

    await prisma.course.delete({ where: { id } });

    await logAuditEvent({
      actorId: admin.sub,
      action: "COURSE_DELETED",
      targetType: "Course",
      targetId: id,
    });

    return success({ ok: true });
  } catch (err) {
    return handleApiError(err);
  }
}