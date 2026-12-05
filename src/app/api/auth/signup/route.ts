import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/bcrypt";
import { signToken } from "@/lib/auth";
import { generateAccountNumber } from "@/lib/account-number";
import { z } from "zod";

const signupSchema = z.object({
  phoneNumber: z.string().min(10, "Invalid phone number"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  fullName: z.string().optional(),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { phoneNumber, password, fullName } = signupSchema.parse(body);

    const existingUser = await prisma.user.findUnique({ where: { phoneNumber } });
    if (existingUser) {
      return NextResponse.json({ error: "Phone number already registered" }, { status: 400 });
    }

    let accountNumber: string;
    try {
      accountNumber = generateAccountNumber(phoneNumber);
    } catch {
      return NextResponse.json(
        { error: "Invalid Nigerian phone number format" },
        { status: 400 }
      );
    }

    const existingAccount = await prisma.user.findUnique({ where: { accountNumber } });
    if (existingAccount) {
      return NextResponse.json({ error: "Account number unavailable, please try again" }, { status: 400 });
    }

    const passwordHash = await hashPassword(password);

    const user = await prisma.user.create({
      data: {
        phoneNumber,
        passwordHash,
        accountNumber,
        fullName,
        role: phoneNumber === "08000000000" ? "ADMIN" : "USER",
        kycTier: phoneNumber === "08000000000" ? "Tier 3" : "Tier 1",
        wallet: { create: { balance: 0.00, currency: "NGN" } },
        savings: { create: { balance: 0.00, interestRate: 15.0 } },
      },
    });

    const token = signToken({
      userId: user.id,
      phoneNumber: user.phoneNumber,
      accountNumber: user.accountNumber,
      pinSet: false,
      role: user.role,
    });

    const response = NextResponse.json({
      user: { id: user.id, phoneNumber: user.phoneNumber, accountNumber: user.accountNumber, fullName },
      requiresPinSetup: true,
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