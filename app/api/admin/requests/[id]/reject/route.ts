import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireSession } from '@/lib/auth-helpers';
import { Role, RequestStatus } from '@prisma/client';
import { rejectionSchema } from '@/utils/validators';
import { recordAudit } from '@/utils/audit';

interface Params { params: { id: string } }

export async function POST(request: Request, { params }: Params) {
  const session = await requireSession();
  if (session.user.role !== Role.ADMIN) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  const existing = await prisma.eventRequest.findUnique({ where: { id: params.id } });
  if (!existing || existing.status !== RequestStatus.PENDING) return NextResponse.json({ error: 'Not found or not pending' }, { status: 404 });

  const payload = await request.json();
  const validated = rejectionSchema.safeParse(payload);
  if (!validated.success) return NextResponse.json({ error: validated.error.flatten() }, { status: 400 });

  const updated = await prisma.eventRequest.update({
    where: { id: params.id },
    data: {
      status: RequestStatus.REJECTED,
      rejectionReason: validated.data.reason,
      rejectedAt: new Date(),
    },
  });
  await recordAudit(session.user.id as string, 'REJECT_REQUEST', 'EventRequest', updated.id, { status: updated.status });
  return NextResponse.json(updated);
}
