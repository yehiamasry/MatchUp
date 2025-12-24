import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireSession } from '@/lib/auth-helpers';
import { Role } from '@prisma/client';
import bcrypt from 'bcryptjs';

export async function GET() {
  const session = await requireSession();
  if (session.user.role !== Role.ADMIN) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  const users = await prisma.user.findMany({ include: { company: true } });
  return NextResponse.json(users);
}

export async function POST(request: Request) {
  const session = await requireSession();
  if (session.user.role !== Role.ADMIN) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  const body = await request.json();
  const { email, password, role, companyId, isActive } = body;
  if (!email || !password || !role) return NextResponse.json({ error: 'Missing fields' }, { status: 400 });
  const passwordHash = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({ data: { email, passwordHash, role, companyId, isActive: isActive ?? true } });
  return NextResponse.json(user, { status: 201 });
}

export async function PUT(request: Request) {
  const session = await requireSession();
  if (session.user.role !== Role.ADMIN) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  const body = await request.json();
  const { id, isActive } = body;
  if (!id) return NextResponse.json({ error: 'Missing user id' }, { status: 400 });
  const user = await prisma.user.update({ where: { id }, data: { isActive } });
  return NextResponse.json(user);
}
