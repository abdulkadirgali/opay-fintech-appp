import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { verifyToken } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const transferOPaySchema = z.object({
  recipientAccountNumber: z.string().min(10, "Recipient account number required"),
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
    const { recipientAccountNumber, amount, remark } = transferOPaySchema.parse(body);

    // Find recipient
    const recipient = await prisma.user.findUnique({
      where: { accountNumber: recipientAccountNumber },
      include: { wallet: true },
    });

    if (!recipient || !recipient.wallet) {
      return NextResponse.json({ error: "Recipient not found" }, { status: 404 });
    }

    if (recipient.id === payload.userId) {
      return NextResponse.json({ error: "Cannot transfer to yourself" }, { status: 400 });
    }

    // Find sender wallet
    const sender = await prisma.user.findUnique({
      where: { id: payload.userId },
      include: { wallet: true },
    });

    if (!sender || !sender.wallet) {
      return NextResponse.json({ error: "Sender wallet not found" }, { status: 404 });
    }

    // Validate sufficient balance
    if (Number(sender.wallet.balance) < amount) {
      return NextResponse.json({ error: "Insufficient balance" }, { status: 400 });
    }

    const debitRef = `TRF${Date.now()}${Math.floor(Math.random() * 1000)}`;
    const creditRef = `CRD${Date.now()}${Math.floor(Math.random() * 1000)}`;

    // Atomic transaction
    const [, senderDebit, receiverCredit] = await prisma.$transaction([
      // Deduct from sender
      prisma.wallet.update({
        where: { id: sender.wallet.id },
        data: { balance: { decrement: amount } },
      }),
      // Credit receiver
      prisma.wallet.update({
        where: { id: recipient.wallet.id },
        data: { balance: { increment: amount } },
      }),
      // Sender debit transaction
      prisma.transaction.create({
        data: {
          reference: debitRef,
          type: "DEBIT",
          category: "TRANSFER",
          amount,
          currency: "NGN",
          status: "COMPLETED",
          description: remark || `Transfer to ${recipient.fullName}`,
          userId: sender.id,
          walletId: sender.wallet.id,
          counterpartyPhone: recipient.phoneNumber,
          counterpartyName: recipient.fullName,
          counterpartyAccount: recipient.accountNumber,
        },
      }),
      // Receiver credit transaction
      prisma.transaction.create({
        data: {
          reference: creditRef,
          type: "CREDIT",
          category: "TRANSFER",
          amount,
          currency: "NGN",
          status: "COMPLETED",
          description: `Received from ${sender.fullName}`,
          userId: recipient.id,
          walletId: recipient.wallet.id,
          counterpartyPhone: sender.phoneNumber,
          counterpartyName: sender.fullName,
          counterpartyAccount: sender.accountNumber,
        },
      }),
    ]);

    return NextResponse.json({
      success: true,
      reference: debitRef,
      amount,
      newBalance: Number(senderDebit.balance),
      recipient: {
        accountNumber: recipient.accountNumber,
        fullName: recipient.fullName,
      },
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: (error as any).issues?.[0]?.message || "Invalid input" }, { status: 400 });
    }
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}