export const dynamic = "force-dynamic";

import { NextRequest } from "next/server";
import { getRefreshToken, setAuthCookies, clearAuthCookies } from "@/lib/auth/cookies";
import { verifyRefreshToken, signAccessToken, signRefreshToken } from "@/lib/auth/tokens";
import { prisma } from "@/lib/prisma";
import { success, error, handleApiError } from "@/lib/api-response";
import { logAuditEvent } from "@/lib/audit";
import { getClientIp } from "@/lib/request";
import crypto from "crypto";

export async function POST(req: NextRequest) {
  try {
    const token = await getRefreshToken();
    if (!token) return error("UNAUTHORIZED", "No refresh token", 401);

    const payload = await verifyRefreshToken(token);
    if (!payload) {
      const response = error("UNAUTHORIZED", "Invalid refresh token", 401);
      clearAuthCookies(response);
      return response;
    }

    const storedToken = await prisma.refreshToken.findUnique({
      where: { id: payload.jti },
      include: { user: { select: { id: true, role: true, status: true } } },
    });

    // Reuse Detection & Revocation Check
    if (!storedToken || storedToken.revokedAt || storedToken.expiresAt < new Date() || storedToken.user.status !== "ACTIVE") {
      // If token was rotated (has replacedByTokenId) or revoked, this is a breach.
      if (storedToken?.replacedByTokenId || storedToken?.revokedAt) {
        await prisma.refreshToken.updateMany({
          where: { familyId: storedToken.familyId },
          data: { revokedAt: new Date() },
        });
        await logAuditEvent({ actorId: payload.sub, action: "REFRESH_TOKEN_REUSE_DETECTED", metadata: { familyId: storedToken.familyId }, ipAddress: getClientIp(req) });
      }
      
      const response = error("UNAUTHORIZED", "Session expired or invalid", 401);
      clearAuthCookies(response);
      return response;
    }

    // Rotation
    const newJti = crypto.randomUUID();
    const newRefreshTokenString = await signRefreshToken({ sub: storedToken.userId, jti: newJti, familyId: storedToken.familyId });
    const newTokenHash = crypto.createHash("sha256").update(newRefreshTokenString).digest("hex");

    // Transaction: Revoke old, create new, link them
    await prisma.$transaction([
      prisma.refreshToken.update({
        where: { id: storedToken.id },
        data: { revokedAt: new Date() },
      }),
      prisma.refreshToken.create({
        data: {
          id: newJti,
          userId: storedToken.userId,
          familyId: storedToken.familyId,
          tokenHash: newTokenHash,
          expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
          ipAddress: getClientIp(req),
          userAgent: req.headers.get("user-agent") || undefined,
        },
      }),
      prisma.refreshToken.update({
        where: { id: storedToken.id },
        data: { replacedByTokenId: newJti },
      }),
    ]);

    const newAccessToken = await signAccessToken({ sub: storedToken.userId, role: storedToken.user.role });

    const response = success({ ok: true });
    setAuthCookies(response, newAccessToken, newRefreshTokenString);
    return response;

  } catch (err) {
    return handleApiError(err);
  }
}
