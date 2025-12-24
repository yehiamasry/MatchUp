import { describe, expect, it, vi, beforeEach } from 'vitest';

vi.mock('@/lib/auth-helpers', () => ({
  requireSession: vi.fn(async () => ({ user: { id: 'u1', role: 'COMPANY', companyId: 'c1' } })),
}));

const createMock = vi.fn();
vi.mock('@/lib/prisma', () => ({
  prisma: {
    eventRequest: {
      create: createMock,
      findMany: vi.fn(async () => []),
    },
  },
}));

import { POST as createRequest } from '@/app/api/requests/route';

describe('Request workflow API', () => {
  beforeEach(() => {
    createMock.mockReset();
  });

  it('creates draft requests as company user', async () => {
    createMock.mockResolvedValue({ id: 'r1', status: 'DRAFT' });
    const payload = {
      title: 'Concert',
      description: 'Front of house support',
      city: 'NYC',
      venue: 'Madison Square Garden',
      address: '4 Pennsylvania Plaza',
      startAt: new Date(Date.now() + 3600 * 1000).toISOString(),
      endAt: new Date(Date.now() + 7200 * 1000).toISOString(),
      ushersNeeded: 10,
      teamLeadersNeeded: 2,
      genderPreference: 'ANY',
      skillsTags: [],
    };
    const req = new Request('http://localhost/api/requests', { method: 'POST', body: JSON.stringify(payload) });
    const res = await createRequest(req as any);
    expect(res.status).toBe(201);
  });

  it('rejects invalid date ordering', async () => {
    const payload = {
      title: 'Concert',
      description: 'Front of house support',
      city: 'NYC',
      venue: 'MSG',
      address: '4 Pennsylvania Plaza',
      startAt: new Date(Date.now() + 7200 * 1000).toISOString(),
      endAt: new Date(Date.now() + 3600 * 1000).toISOString(),
      ushersNeeded: 10,
      teamLeadersNeeded: 2,
      genderPreference: 'ANY',
      skillsTags: [],
    };
    const req = new Request('http://localhost/api/requests', { method: 'POST', body: JSON.stringify(payload) });
    const res = await createRequest(req as any);
    expect(res.status).toBe(400);
  });
});
