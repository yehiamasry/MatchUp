import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireSession } from '@/lib/auth-helpers';
import { Role, RequestStatus } from '@prisma/client';
import { eventRequestSchema } from '@/utils/validators';
import { recordAudit } from '@/utils/audit';

interface Params { params: { id: string } }

async function ensureCompanyOwnership(id: string, companyId: string) {
  const request = await prisma.eventRequest.findUnique({ where: { id } });
  if (!request || request.companyId !== companyId) return null;
  return request;
}

export async function PUT(request: Request, { params }: Params) {
  const session = await requireSession();
  if (session.user.role !== Role.COMPANY) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const existing = await ensureCompanyOwnership(params.id, session.user.companyId || '');
  if (!existing) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  if (![RequestStatus.DRAFT, RequestStatus.REJECTED].includes(existing.status)) {
    return NextResponse.json({ error: 'Only draft or rejected can be edited' }, { status: 400 });
  }

  const json = await request.json();
  const parsed = eventRequestSchema.safeParse(json);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  const { startAt, endAt, ...rest } = parsed.data;
  if (new Date(endAt) <= new Date(startAt)) {
    return NextResponse.json({ error: 'endAt must be after startAt' }, { status: 400 });
  }

  const updated = await prisma.eventRequest.update({
    where: { id: params.id },
    data: {
      ...rest,
      startAt: new Date(startAt),
      endAt: new Date(endAt),
      status: existing.status,
      rejectionReason: existing.status === RequestStatus.REJECTED ? null : existing.rejectionReason,
    },
  });
  await recordAudit(session.user.id as string, 'UPDATE_REQUEST', 'EventRequest', updated.id, { status: updated.status });
  return NextResponse.json(updated);
}

export async function DELETE(_req: Request, { params }: Params) {
  const session = await requireSession();
  if (session.user.role !== Role.COMPANY) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const existing = await ensureCompanyOwnership(params.id, session.user.companyId || '');
  if (!existing) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  if (existing.status !== RequestStatus.DRAFT) {
    return NextResponse.json({ error: 'Only drafts can be deleted' }, { status: 400 });
  }

  await prisma.attachment.deleteMany({ where: { requestId: params.id } });
  await prisma.eventRequest.delete({ where: { id: params.id } });
  await recordAudit(session.user.id as string, 'DELETE_REQUEST', 'EventRequest', params.id);
  return NextResponse.json({ success: true });
}
