import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { comparePassword } from "@/lib/bcrypt";
import { signToken } from "@/lib/auth";
import { z } from "zod";

const loginSchema = z.object({
  phoneNumber: z.string().min(10, "Invalid phone number"),
  password: z.string().min(1, "Password is required"),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { phoneNumber, password } = loginSchema.parse(body);

    const user = await prisma.user.findUnique({ where: { phoneNumber } });
    if (!user) {
      return NextResponse.json({ error: "Invalid phone number or password" }, { status: 401 });
    }

    const isValid = await comparePassword(password, user.passwordHash);
    if (!isValid) {
      return NextResponse.json({ error: "Invalid phone number or password" }, { status: 401 });
    }

    const token = signToken({
      userId: user.id,
      phoneNumber: user.phoneNumber,
      accountNumber: user.accountNumber,
      pinSet: !!user.transactionPinHash,
      role: user.role,
    });

    const response = NextResponse.json({
      user: {
        id: user.id,
        phoneNumber: user.phoneNumber,
        accountNumber: user.accountNumber,
        fullName: user.fullName,
        pinSet: !!user.transactionPinHash,
      },
      requiresPinSetup: !user.transactionPinHash,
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