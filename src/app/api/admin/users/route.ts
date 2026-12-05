import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { verifyToken } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

async function getAdminUserId(req: Request): Promise<string | null> {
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

export async function GET() {
  const userId = await getAdminUserId(new Request("http://localhost/api/admin/users"));
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const admin = await requireAdmin(userId);
  if (!admin) {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }

  const users = await prisma.user.findMany({
    include: {
      wallet: true,
      savings: true,
      _count: { select: { transactions: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({
    users: users.map((u) => ({
      id: u.id,
      phoneNumber: u.phoneNumber,
      accountNumber: u.accountNumber,
      fullName: u.fullName,
      role: u.role,
      isFrozen: u.isFrozen,
      kycTier: u.kycTier,
      walletBalance: Number(u.wallet?.balance || 0),
      savingsBalance: Number(u.savings?.balance || 0),
      transactionCount: u._count.transactions,
      createdAt: u.createdAt,
    })),
  });
}