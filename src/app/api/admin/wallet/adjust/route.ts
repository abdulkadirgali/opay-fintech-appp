import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { verifyToken } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

async function getAdminUserId(): Promise<string | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;
  if (!token) return null;
  try {
    const payload = verifyToken(token);
    return payload.userId;
  } catch {
    return null;
  }
}

async function requireAdmin(userId: string) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user || user.role !== "ADMIN") {
    return null;
  }
  return user;
}

const adjustSchema = z.object({
  targetUserId: z.string(),
  amount: z.number(),
  type: z.enum(["CREDIT", "DEBIT"]),
  description: z.string().default("Admin Adjustment"),
});

export async function POST(req: Request) {
  const adminUserId = await getAdminUserId();
  if (!adminUserId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const admin = await requireAdmin(adminUserId);
  if (!admin) {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }

  try {
    const body = await req.json();
    const { targetUserId, amount, type, description } = adjustSchema.parse(body);

    const targetUser = await prisma.user.findUnique({
      where: { id: targetUserId },
      include: { wallet: true },
    });

    if (!targetUser || !targetUser.wallet) {
      return NextResponse.json({ error: "Target user or wallet not found" }, { status: 404 });
    }

    if (type === "DEBIT" && Number(targetUser.wallet.balance) < amount) {
      return NextResponse.json({ error: "Insufficient balance" }, { status: 400 });
    }

    const reference = `ADJ${Date.now()}${Math.floor(Math.random() * 1000)}`;

    const [updatedWallet, transaction] = await prisma.$transaction([
      prisma.wallet.update({
        where: { id: targetUser.wallet.id },
        data: {
          balance:
            type === "CREDIT"
              ? { increment: amount }
              : { decrement: amount },
        },
      }),
      prisma.transaction.create({
        data: {
          reference,
          type: type === "CREDIT" ? "CREDIT" : "DEBIT",
          category: "ADD_MONEY",
          amount,
          currency: "NGN",
          status: "COMPLETED",
          description: description || "Admin Adjustment",
          userId: targetUserId,
          walletId: targetUser.wallet.id,
          metadata: JSON.stringify({ adjustedBy: adminUserId }),
        },
      }),
    ]);

    return NextResponse.json({
      success: true,
      newBalance: Number(updatedWallet.balance),
      transaction: {
        reference: transaction.reference,
        amount: Number(transaction.amount),
        type: transaction.type,
      },
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: (error as any).issues?.[0]?.message || "Invalid input" }, { status: 400 });
    }
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}