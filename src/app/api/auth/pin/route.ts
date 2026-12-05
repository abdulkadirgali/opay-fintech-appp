import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashPin } from "@/lib/bcrypt";
import { signToken } from "@/lib/auth";
import { verifyToken } from "@/lib/auth";
import { z } from "zod";

const pinSchema = z.object({
  pin: z.string().length(4, "PIN must be 4 digits").regex(/^\d{4}$/, "PIN must be 4 digits"),
  confirmPin: z.string().optional(),
});

function getUserIdFromRequest(req: Request): string | null {
  const token = req.headers.get("cookie")?.split("; ").find((row) => row.startsWith("token="))?.split("=")[1];
  if (!token) return null;
  try {
    const payload = verifyToken(token);
    return payload.userId;
  } catch {
    return null;
  }
}

export async function POST(req: Request) {
  try {
    const userId = getUserIdFromRequest(req);
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { pin, confirmPin } = pinSchema.parse(body);

    if (confirmPin && pin !== confirmPin) {
      return NextResponse.json({ error: "PINs do not match" }, { status: 400 });
    }

    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const pinHash = await hashPin(pin);

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: { transactionPinHash: pinHash, pinSetAt: new Date() },
    });

    const token = signToken({
      userId: updatedUser.id,
      phoneNumber: updatedUser.phoneNumber,
      accountNumber: updatedUser.accountNumber,
      pinSet: true,
      role: updatedUser.role,
    });

    const response = NextResponse.json({
      success: true,
      message: "Transaction PIN set successfully",
    });

    response.cookies.set("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7,
      path: "/",
    });

    return response;
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: (error as any).issues?.[0]?.message || "Invalid input" }, { status: 400 });
    }
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}