import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { updateStudentSchema } from "@/lib/validations/student";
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
    const student = await prisma.student.findUnique({
      where: { id },
      include: { user: { select: { email: true, status: true } }, enrollments: { include: { course: true } } },
    });

    if (!student) return error("NOT_FOUND", "Student not found", 404);
    return success(student);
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
    const data = updateStudentSchema.parse(body);

    const existingStudent = await prisma.student.findUnique({ where: { id } });
    if (!existingStudent) return error("NOT_FOUND", "Student not found", 404);

    const updatedStudent = await prisma.student.update({
      where: { id },
      data: {
        firstName: data.firstName,
        lastName: data.lastName,
        phone: data.phone,
        address: data.address,
        user: data.status ? { update: { status: data.status } } : undefined,
      },
      include: { user: { select: { email: true, status: true } } },
    });

    await logAuditEvent({
      actorId: admin.sub,
      action: "STUDENT_UPDATED",
      targetType: "Student",
      targetId: id,
    });

    return success(updatedStudent);
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const admin = await requireAdmin();
    if (!admin) return error("FORBIDDEN", "Admin access required", 403);

    const { id } = await params;
    const student = await prisma.student.findUnique({ where: { id } });
    if (!student) return error("NOT_FOUND", "Student not found", 404);

    // Deleting the User cascades to the Student profile
    await prisma.user.delete({ where: { id: student.userId } });

    await logAuditEvent({
      actorId: admin.sub,
      action: "STUDENT_DELETED",
      targetType: "Student",
      targetId: id,
    });

    return success({ ok: true });
  } catch (err) {
    return handleApiError(err);
  }
}