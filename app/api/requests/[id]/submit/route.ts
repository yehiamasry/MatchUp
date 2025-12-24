import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireSession } from '@/lib/auth-helpers';
import { Role, RequestStatus } from '@prisma/client';
import { submitRequirements } from '@/utils/validators';
import { recordAudit } from '@/utils/audit';

interface Params { params: { id: string } }

export async function POST(request: Request, { params }: Params) {
  const session = await requireSession();
  if (session.user.role !== Role.COMPANY) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  const existing = await prisma.eventRequest.findUnique({ where: { id: params.id } });
  if (!existing || existing.companyId !== session.user.companyId) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  if (![RequestStatus.DRAFT, RequestStatus.REJECTED].includes(existing.status)) {
    return NextResponse.json({ error: 'Only draft or rejected can be submitted' }, { status: 400 });
  }

  const payload = await request.json();
  const validated = submitRequirements.safeParse(payload);
  if (!validated.success) return NextResponse.json({ error: validated.error.flatten() }, { status: 400 });

  const updated = await prisma.eventRequest.update({
    where: { id: params.id },
    data: {
      contactName: validated.data.contactName,
      contactPhone: validated.data.contactPhone,
      contactEmail: validated.data.contactEmail,
      status: RequestStatus.PENDING,
      submittedAt: new Date(),
      rejectionReason: null,
    },
  });
  await recordAudit(session.user.id as string, 'SUBMIT_REQUEST', 'EventRequest', updated.id, { status: updated.status });
  return NextResponse.json(updated);
}
