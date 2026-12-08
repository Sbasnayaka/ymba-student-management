
export function getClientIp(req: Request): string | undefined {
  const forwardedFor = req.headers.get("x-forwarded-for");

  if (forwardedFor) {
    const clientIp = forwardedFor.split(",")[0]?.trim();
    if (clientIp) return clientIp;
  }

  return req.headers.get("x-real-ip")?.trim() || undefined;
}
