export const dynamic = "force-dynamic";

import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyAccessToken } from "@/lib/auth/tokens";
import { getAccessToken } from "@/lib/auth/cookies";
import { success, error, handleApiError } from "@/lib/api-response";
import { updateProfileSchema } from "@/lib/validations/studentProfile";

async function getStudentContext() {
  const token = await getAccessToken();
  if (!token) return null;
  const payload = await verifyAccessToken(token);
  if (!payload || payload.role !== "STUDENT") return null;
  
  const student = await prisma.student.findUnique({
    where: { userId: payload.sub },
    include: { user: { select: { email: true, status: true } } }
  });
  return student;
}

export async function GET() {
  try {
    const student = await getStudentContext();
    if (!student) return error("FORBIDDEN", "Student access required", 403);
    return success(student);
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const student = await getStudentContext();
    if (!student) return error("FORBIDDEN", "Student access required", 403);

    const body = await req.json();
    const data = updateProfileSchema.parse(body);

    const updated = await prisma.student.update({
      where: { id: student.id },
      data: {
        phone: data.phone,
        address: data.address,
        firstName: data.firstName,
        lastName: data.lastName,
      }
    });

    return success(updated);
  } catch (err) {
    return handleApiError(err);
  }
}
