import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireSession } from '@/lib/auth-helpers';
import { Role, RequestStatus } from '@prisma/client';

export async function GET(request: Request) {
  const session = await requireSession();
  if (session.user.role !== Role.ADMIN) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  const { searchParams } = new URL(request.url);
  const statusParam = searchParams.get('status');
  const where = statusParam ? { status: statusParam as RequestStatus } : {};

  const requests = await prisma.eventRequest.findMany({
    where,
    include: { company: true },
    orderBy: { submittedAt: 'desc' },
  });
  return NextResponse.json(requests);
}
