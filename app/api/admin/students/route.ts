export const dynamic = "force-dynamic";

import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/auth/password";
import { createStudentSchema } from "@/lib/validations/student";
import { verifyAccessToken } from "@/lib/auth/tokens";
import { getAccessToken } from "@/lib/auth/cookies";
import { success, error, handleApiError } from "@/lib/api-response";
import { logAuditEvent } from "@/lib/audit";

// Helper to check Admin role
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
            { firstName: { contains: search, mode: "insensitive" as const } },
            { lastName: { contains: search, mode: "insensitive" as const } },
            { studentNumber: { contains: search, mode: "insensitive" as const } },
            { user: { email: { contains: search, mode: "insensitive" as const } } },
          ],
        }
      : {};

    const [students, total] = await Promise.all([
      prisma.student.findMany({
        where,
        skip,
        take: limit,
        include: { user: { select: { email: true, status: true } } },
        orderBy: { createdAt: "desc" },
      }),
      prisma.student.count({ where }),
    ]);

    return success({
      data: students,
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
    const { firstName, lastName, email, password, phone, address } = createStudentSchema.parse(body);
    const normalizedEmail = email.toLowerCase();

    const existingUser = await prisma.user.findUnique({ where: { email: normalizedEmail } });
    if (existingUser) return error("EMAIL_EXISTS", "A user with this email already exists", 409);

    const passwordHash = await hashPassword(password);
    // Generate a simple unique student number
    const studentNumber = `YMBA-${Date.now().toString().slice(-6)}`;

    const newStudent = await prisma.user.create({
      data: {
        email: normalizedEmail,
        passwordHash,
        role: "STUDENT",
        status: "ACTIVE",
        student: {
          create: {
            studentNumber,
            firstName,
            lastName,
            phone,
            address,
          },
        },
      },
      include: { student: true },
    });

    await logAuditEvent({
      actorId: admin.sub,
      action: "STUDENT_CREATED",
      targetType: "Student",
      targetId: newStudent.student?.id,
    });

    return success(newStudent, 201);
  } catch (err) {
    return handleApiError(err);
  }
}
