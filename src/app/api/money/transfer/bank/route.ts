import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { verifyToken } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const transferBankSchema = z.object({
  bankCode: z.string(),
  bankName: z.string(),
  accountNumber: z.string().min(10, "Account number required"),
  accountName: z.string().min(1, "Account name required"),
  amount: z.number().positive("Amount must be positive"),
  remark: z.string().optional(),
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
    const { bankCode, bankName, accountNumber, accountName, amount, remark } = transferBankSchema.parse(body);

    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
      include: { wallet: true },
    });

    if (!user || !user.wallet) {
      return NextResponse.json({ error: "Wallet not found" }, { status: 404 });
    }

    // Validate sufficient balance
    if (Number(user.wallet.balance) < amount) {
      return NextResponse.json({ error: "Insufficient balance" }, { status: 400 });
    }

    const reference = `BNK${Date.now()}${Math.floor(Math.random() * 1000)}`;

    // Atomic transaction: debit wallet + record transaction
    const [updatedWallet, transaction] = await prisma.$transaction([
      prisma.wallet.update({
        where: { id: user.wallet.id },
        data: { balance: { decrement: amount } },
      }),
      prisma.transaction.create({
        data: {
          reference,
          type: "DEBIT",
          category: "BANK_TRANSFER",
          amount,
          currency: "NGN",
          status: "COMPLETED",
          description: remark || `Bank transfer to ${bankName} (${accountNumber})`,
          userId: user.id,
          walletId: user.wallet.id,
          counterpartyPhone: accountNumber,
          counterpartyName: accountName,
          counterpartyAccount: accountNumber,
        },
      }),
    ]);

    return NextResponse.json({
      success: true,
      reference,
      amount,
      newBalance: Number(updatedWallet.balance),
      bank: {
        code: bankCode,
        name: bankName,
      },
      beneficiary: {
        accountNumber,
        accountName,
      },
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: (error as any).issues?.[0]?.message || "Invalid input" }, { status: 400 });
    }
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}