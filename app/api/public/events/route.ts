import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { RequestStatus } from '@prisma/client';

export async function GET() {
  const events = await prisma.eventRequest.findMany({
    where: { status: RequestStatus.APPROVED },
    include: { company: true },
    orderBy: { startAt: 'asc' },
  });
  return NextResponse.json(events);
}
