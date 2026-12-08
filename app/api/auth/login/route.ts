export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { verifyPassword } from "@/lib/auth/password";
import { signAccessToken, signRefreshToken } from "@/lib/auth/tokens";
import { setAuthCookies } from "@/lib/auth/cookies";
import { success, error, handleApiError } from "@/lib/api-response";
import { logAuditEvent } from "@/lib/audit";
import { getClientIp } from "@/lib/request";
import crypto from "crypto";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { email, password } = loginSchema.parse(body);
    const normalizedEmail = email.toLowerCase();

    const user = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (!user || user.status !== "ACTIVE") {
      await logAuditEvent({ action: "LOGIN_FAILED", metadata: { email: normalizedEmail }, ipAddress: getClientIp(req) });
      return error("INVALID_CREDENTIALS", "Invalid email or password.", 401);
    }

    const isValid = await verifyPassword(password, user.passwordHash);
    if (!isValid) {
      await logAuditEvent({ action: "LOGIN_FAILED", metadata: { email: normalizedEmail }, ipAddress: getClientIp(req) });
      return error("INVALID_CREDENTIALS", "Invalid email or password.", 401);
    }

    await prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    // Create Refresh Token record
    const jti = crypto.randomUUID();
    const familyId = crypto.randomUUID();
    
    // We will implement the actual refresh token later, but we need the jti for the DB
    const refreshTokenString = await signRefreshToken({ sub: user.id, jti, familyId });
    const tokenHash = crypto.createHash("sha256").update(refreshTokenString).digest("hex");

    await prisma.refreshToken.create({
      data: {
        id: jti,
        userId: user.id,
        familyId,
        tokenHash,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        ipAddress: getClientIp(req),
        userAgent: req.headers.get("user-agent") || undefined,
      },
    });

    const accessToken = await signAccessToken({ sub: user.id, role: user.role });

    const response = success({
      user: { id: user.id, email: user.email, role: user.role },
    });

    setAuthCookies(response, accessToken, refreshTokenString);
    await logAuditEvent({ actorId: user.id, action: "LOGIN_SUCCESS", ipAddress: getClientIp(req) });

    return response;
  } catch (err) {
    return handleApiError(err);
  }
}
