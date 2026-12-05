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

export async function GET(req: Request) {
  const userId = await getAdminUserId(req);
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const admin = await requireAdmin(userId);
  if (!admin) {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status");
  const category = searchParams.get("category");
  const type = searchParams.get("type");
  const search = searchParams.get("search");

  const where: Record<string, unknown> = {};
  if (status) where.status = status;
  if (category) where.category = category;
  if (type) where.type = type;
  if (search) {
    where.OR = [
      { reference: { contains: search } },
      { counterpartyName: { contains: search } },
      { counterpartyPhone: { contains: search } },
      { description: { contains: search } },
    ];
  }

  const transactions = await prisma.transaction.findMany({
    where,
    include: {
      user: {
        select: {
          id: true,
          phoneNumber: true,
          fullName: true,
          accountNumber: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return NextResponse.json({
    transactions: transactions.map((tx) => ({
      id: tx.id,
      reference: tx.reference,
      type: tx.type,
      category: tx.category,
      amount: Number(tx.amount),
      status: tx.status,
      description: tx.description,
      counterpartyName: tx.counterpartyName,
      counterpartyPhone: tx.counterpartyPhone,
      counterpartyAccount: tx.counterpartyAccount,
      userId: tx.userId,
      userPhone: tx.user.phoneNumber,
      userName: tx.user.fullName,
      userAccount: tx.user.accountNumber,
      createdAt: tx.createdAt,
    })),
  });
}