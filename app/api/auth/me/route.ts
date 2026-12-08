export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { verifyAccessToken } from "@/lib/auth/tokens";
import { getAccessToken } from "@/lib/auth/cookies";
import { prisma } from "@/lib/prisma";
import { success, error, handleApiError } from "@/lib/api-response";

export async function GET() {
  try {
    const token = await getAccessToken();
    if (!token) return error("UNAUTHORIZED", "Not authenticated", 401);

    const payload = await verifyAccessToken(token);
    if (!payload) return error("UNAUTHORIZED", "Invalid token", 401);

    const user = await prisma.user.findUnique({
      where: { id: payload.sub },
      select: { id: true, email: true, role: true, status: true },
    });

    if (!user || user.status !== "ACTIVE") {
      return error("UNAUTHORIZED", "User no longer active", 401);
    }

    return success({ user });
  } catch (err) {
    return handleApiError(err);
  }
}
