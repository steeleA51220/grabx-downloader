import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import bcrypt from "bcryptjs";
import { prisma } from "@grabx/database";
import { apiError } from "@/lib/errors";
import { signAdminToken } from "@/lib/admin-auth";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return apiError("UNAUTHORIZED", "Invalid email or password", 401);
    }

    const { email, password } = parsed.data;

    let admin = await prisma.admin.findUnique({
      where: { email },
    });

    // Auto-create default admin if none exists in dev
    if (!admin && email === (process.env.ADMIN_INITIAL_EMAIL || "admin@grabx.app")) {
      const defaultPass = process.env.ADMIN_INITIAL_PASSWORD || "AdminGrabX2026!Secure";
      const hash = await bcrypt.hash(defaultPass, 10);
      admin = await prisma.admin.create({
        data: {
          email,
          passwordHash: hash,
          role: "superadmin",
        },
      });
    }

    if (!admin) {
      return apiError("UNAUTHORIZED", "Invalid credentials", 401);
    }

    const match = await bcrypt.compare(password, admin.passwordHash);
    if (!match) {
      return apiError("UNAUTHORIZED", "Invalid credentials", 401);
    }

    const token = signAdminToken(admin.id, admin.email);

    const response = NextResponse.json({
      token,
      email: admin.email,
      role: admin.role,
    });

    response.cookies.set({
      name: "grabx_admin_token",
      value: token,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return response;
  } catch (err: any) {
    return apiError("UNAUTHORIZED", "Login processing failed", 500);
  }
}
