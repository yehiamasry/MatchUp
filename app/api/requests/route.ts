import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireSession } from '@/lib/auth-helpers';
import { Role, RequestStatus } from '@prisma/client';
import { eventRequestSchema } from '@/utils/validators';
import { recordAudit } from '@/utils/audit';

export async function GET() {
  const session = await requireSession();
  if (session.user.role !== Role.COMPANY) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const requests = await prisma.eventRequest.findMany({
    where: { companyId: session.user.companyId || '' },
    orderBy: { createdAt: 'desc' },
  });
  return NextResponse.json(requests);
}

export async function POST(request: Request) {
  const session = await requireSession();
  if (session.user.role !== Role.COMPANY) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const json = await request.json();
  const parsed = eventRequestSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const { startAt, endAt, ...rest } = parsed.data;
  if (new Date(endAt) <= new Date(startAt)) {
    return NextResponse.json({ error: 'endAt must be after startAt' }, { status: 400 });
  }

  const created = await prisma.eventRequest.create({
    data: {
      ...rest,
      startAt: new Date(startAt),
      endAt: new Date(endAt),
      companyId: session.user.companyId!,
      createdById: session.user.id as string,
      status: RequestStatus.DRAFT,
    },
  });

  await recordAudit(session.user.id as string, 'CREATE_REQUEST', 'EventRequest', created.id, { status: created.status });
  return NextResponse.json(created, { status: 201 });
}
