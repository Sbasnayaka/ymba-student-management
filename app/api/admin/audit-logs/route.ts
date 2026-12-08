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
    if (!payload || payload.role !== "ADMIN") return error("FORBIDDEN", "Admin access required", 403);

    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "20");
    const action = searchParams.get("action");
    const skip = (page - 1) * limit;

    const where: any = {};
    if (action) where.action = action;

    const [logs, total] = await Promise.all([
      prisma.auditLog.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
        include: { actor: { select: { email: true, role: true } } },
      }),
      prisma.auditLog.count({ where }),
    ]);

    return success({
      data: logs,
      meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (err) {
    return handleApiError(err);
  }
}
