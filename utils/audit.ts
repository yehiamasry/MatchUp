import { prisma } from '@/lib/prisma';

export async function recordAudit(
  actorUserId: string,
  action: string,
  entityType: string,
  entityId: string,
  metadata?: Record<string, any>,
) {
  await prisma.auditLog.create({
    data: { actorUserId, action, entityType, entityId, metadata },
  });
}
