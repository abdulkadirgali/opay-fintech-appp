import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { verifyToken } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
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

  const user = await prisma.user.findUnique({
    where: { id: payload.userId },
    include: {
      wallet: true,
      savings: true,
      transactions: {
        orderBy: { createdAt: "desc" },
        take: 10,
      },
    },
  });

  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  return NextResponse.json({
    user: {
      id: user.id,
      phoneNumber: user.phoneNumber,
      accountNumber: user.accountNumber,
      fullName: user.fullName,
      avatarUrl: user.avatarUrl,
      pinSet: !!user.transactionPinHash,
      role: user.role,
      isFrozen: user.isFrozen,
      kycTier: user.kycTier,
    },
    wallet: user.wallet,
    savings: user.savings,
    transactions: user.transactions,
  });
}