import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireSession } from '@/lib/auth-helpers';
import { Role, RequestStatus } from '@prisma/client';
import { recordAudit } from '@/utils/audit';

interface Params { params: { id: string } }

export async function POST(_req: Request, { params }: Params) {
  const session = await requireSession();
  if (session.user.role !== Role.ADMIN) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  const existing = await prisma.eventRequest.findUnique({ where: { id: params.id } });
  if (!existing || existing.status !== RequestStatus.PENDING) return NextResponse.json({ error: 'Not found or not pending' }, { status: 404 });

  const updated = await prisma.eventRequest.update({
    where: { id: params.id },
    data: { status: RequestStatus.APPROVED, approvedAt: new Date() },
  });
  await recordAudit(session.user.id as string, 'APPROVE_REQUEST', 'EventRequest', updated.id, { status: updated.status });
  return NextResponse.json(updated);
}
