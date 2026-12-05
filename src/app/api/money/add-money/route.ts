import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { verifyToken } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const addMoneySchema = z.object({
  amount: z.number().positive("Amount must be positive"),
  method: z.enum(["card", "bank_transfer", "test_deposit"]),
});

export async function POST(req: Request) {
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

    const body = await req.json();
    const { amount, method } = addMoneySchema.parse(body);

    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
      include: { wallet: true },
    });

    if (!user || !user.wallet) {
      return NextResponse.json({ error: "Wallet not found" }, { status: 404 });
    }

    const reference = `DEP${Date.now()}${Math.floor(Math.random() * 1000)}`;

    // Atomic transaction: credit wallet + record transaction
    const [updatedWallet, transaction] = await prisma.$transaction([
      prisma.wallet.update({
        where: { id: user.wallet.id },
        data: { balance: { increment: amount } },
      }),
      prisma.transaction.create({
        data: {
          reference,
          type: "CREDIT",
          category: method === "test_deposit" ? "ADD_MONEY" : "ADD_MONEY",
          amount,
          currency: "NGN",
          status: "COMPLETED",
          description: method === "test_deposit" ? "Quick Top-Up (Test Deposit)" : `Add Money via ${method}`,
          userId: user.id,
          walletId: user.wallet.id,
        },
      }),
    ]);

    return NextResponse.json({
      success: true,
      reference,
      newBalance: Number(updatedWallet.balance),
      transaction: {
        id: transaction.id,
        reference: transaction.reference,
        amount: Number(transaction.amount),
        status: transaction.status,
        createdAt: transaction.createdAt,
      },
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: (error as any).issues?.[0]?.message || "Invalid input" }, { status: 400 });
    }
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}