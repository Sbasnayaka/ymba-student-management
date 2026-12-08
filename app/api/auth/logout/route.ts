export const dynamic = "force-dynamic";

import { NextRequest } from "next/server";
import { getRefreshToken, clearAuthCookies } from "@/lib/auth/cookies";
import { verifyRefreshToken } from "@/lib/auth/tokens";
import { prisma } from "@/lib/prisma";
import { success, handleApiError } from "@/lib/api-response";
import { logAuditEvent } from "@/lib/audit";
import { getClientIp } from "@/lib/request";

export async function POST(req: NextRequest) {
  try {
    const token = await getRefreshToken();
    
    if (token) {
      const payload = await verifyRefreshToken(token);
      if (payload) {
        await prisma.refreshToken.updateMany({
          where: { id: payload.jti, revokedAt: null },
          data: { revokedAt: new Date() },
        });
        await logAuditEvent({ actorId: payload.sub, action: "LOGOUT", ipAddress: getClientIp(req) });
      }
    }

    const response = success({ ok: true });
    clearAuthCookies(response);
    return response;
  } catch (err) {
    return handleApiError(err);
  }
}
