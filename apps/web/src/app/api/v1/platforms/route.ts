import { NextResponse } from "next/server";
import { prisma } from "@grabx/database";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const platforms = await prisma.platform.findMany({
      orderBy: { name: "asc" },
    });
    return NextResponse.json(platforms);
  } catch (err) {
    return NextResponse.json([], { status: 500 });
  }
}
