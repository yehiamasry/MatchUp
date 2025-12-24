import { getServerSession } from 'next-auth';
import { authOptions } from './auth';
import { Role } from '@prisma/client';

export async function requireSession() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    throw new Error('UNAUTHORIZED');
  }
  return session;
}

export function assertRole(session: Awaited<ReturnType<typeof requireSession>>, role: Role) {
  if (session.user.role !== role) {
    throw new Error('FORBIDDEN');
  }
}
