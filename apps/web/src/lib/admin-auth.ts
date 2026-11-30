import { NextRequest } from "next/server";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.ADMIN_JWT_SECRET || "grabx-admin-jwt-secret-key-change-in-prod";

export function signAdminToken(adminId: string, email: string): string {
  return jwt.sign({ adminId, email, role: "superadmin" }, JWT_SECRET, {
    expiresIn: "7d",
  });
}

export function verifyAdminToken(token: string): { adminId: string; email: string } | null {
  try {
    const payload = jwt.verify(token, JWT_SECRET) as any;
    return { adminId: payload.adminId, email: payload.email };
  } catch {
    return null;
  }
}

export function getAdminFromRequest(req: NextRequest): { adminId: string; email: string } | null {
  const authHeader = req.headers.get("authorization");
  if (authHeader && authHeader.startsWith("Bearer ")) {
    return verifyAdminToken(authHeader.substring(7));
  }
  const cookie = req.cookies.get("grabx_admin_token")?.value;
  if (cookie) {
    return verifyAdminToken(cookie);
  }
  return null;
}
