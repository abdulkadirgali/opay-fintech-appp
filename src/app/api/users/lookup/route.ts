import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { verifyToken } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const lookupSchema = z.object({
  identifier: z.string().min(1, "Identifier is required"),
});

export async function GET(req: Request) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    let payload;
    try {
      payload = verifyToken(token);
    } catch {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const identifier = searchParams.get("identifier");

    if (!identifier) {
      return NextResponse.json({ error: "Identifier is required" }, { status: 400 });
    }

    // Validate it's a 10-digit number (account number or phone without +234/0)
    const cleaned = identifier.replace(/[\s\-()+]/g, "").replace(/^\+/, "").replace(/^0/, "").replace(/^234/, "");
    if (!/^\d{10}$/.test(cleaned)) {
      return NextResponse.json({ error: "Invalid account number or phone number" }, { status: 400 });
    }

    // Try to find by account number first, then phone number
    let user = await prisma.user.findUnique({
      where: { accountNumber: cleaned },
      select: { id: true, accountNumber: true, phoneNumber: true, fullName: true },
    });

    if (!user) {
      // Try matching phone number (with or without +234 prefix)
      user = await prisma.user.findFirst({
        where: { phoneNumber: { contains: cleaned } },
        select: { id: true, accountNumber: true, phoneNumber: true, fullName: true },
      });
    }

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Don't return the user's own account
    if (user.id === payload.userId) {
      return NextResponse.json({ error: "Cannot transfer to yourself" }, { status: 400 });
    }

    return NextResponse.json({
      accountNumber: user.accountNumber,
      phoneNumber: user.phoneNumber,
      fullName: user.fullName || "Unknown User",
    });
  } catch (error) {
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}