import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import bcrypt from 'bcryptjs';
import { Role } from '@prisma/client';

export async function POST(request: Request) {
  const body = await request.json();
  const { email, password, companyName, companyCity, companyPhone } = body;

  if (!email || !password || !companyName) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
  }

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return NextResponse.json({ error: 'User already exists' }, { status: 400 });
  }

  const company = await prisma.company.create({
    data: {
      name: companyName,
      city: companyCity,
      phone: companyPhone,
    },
  });
  const passwordHash = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({
    data: {
      email,
      passwordHash,
      role: Role.COMPANY,
      companyId: company.id,
    },
  });

  return NextResponse.json({ id: user.id, email: user.email });
}
