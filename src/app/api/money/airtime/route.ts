import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { verifyToken } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const airtimeSchema = z.object({
  network: z.enum(["MTN", "Airtel", "Glo", "9mobile"]),
  phoneNumber: z.string().min(10, "Phone number required"),
  amount: z.number().positive("Amount must be positive"),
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
    const { network, phoneNumber, amount } = airtimeSchema.parse(body);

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

    const reference = `AIR${Date.now()}${Math.floor(Math.random() * 1000)}`;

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
          category: "AIRTIME",
          amount,
          currency: "NGN",
          status: "COMPLETED",
          description: `Airtime top-up - ${network} ${phoneNumber}`,
          userId: user.id,
          walletId: user.wallet.id,
          counterpartyPhone: phoneNumber,
          metadata: JSON.stringify({ network, phoneNumber }),
        },
      }),
    ]);

    return NextResponse.json({
      success: true,
      reference,
      amount,
      newBalance: Number(updatedWallet.balance),
      network,
      phoneNumber,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: (error as any).issues?.[0]?.message || "Invalid input" }, { status: 400 });
    }
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}