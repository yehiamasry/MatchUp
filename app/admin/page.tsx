'use client';

import { useEffect, useState } from 'react';
import { signIn, signOut, useSession } from 'next-auth/react';

interface RequestItem {
  id: string;
  title: string;
  company: { name: string };
  status: string;
  submittedAt?: string;
  rejectionReason?: string | null;
}

export default function AdminPage() {
  const { data: session } = useSession();
  const [pending, setPending] = useState<RequestItem[]>([]);

  const fetchPending = async () => {
    const res = await fetch('/api/admin/requests?status=PENDING');
    if (res.ok) setPending(await res.json());
  };

  useEffect(() => {
    if (session) fetchPending();
  }, [session]);

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    await signIn('credentials', { email: data.get('email'), password: data.get('password'), redirect: false });
    fetchPending();
  };

  const takeAction = async (id: string, action: 'approve' | 'reject') => {
    const reason = action === 'reject' ? prompt('Enter rejection reason') : undefined;
    const res = await fetch(`/api/admin/requests/${id}/${action}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: action === 'reject' ? JSON.stringify({ reason }) : undefined,
    });
    if (res.ok) fetchPending();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Admin Portal</h1>
          <p className="text-slate-600">Review pending requests and manage companies.</p>
        </div>
        {session ? <button className="text-blue-600" onClick={() => signOut()}>Sign out</button> : null}
      </div>

      {!session && (
        <form className="bg-white p-6 rounded-xl shadow-sm space-y-4" onSubmit={handleLogin}>
          <div className="font-semibold text-slate-900">Admin Login</div>
          <div className="grid gap-4 md:grid-cols-2">
            <input name="email" type="email" required placeholder="Email" className="border rounded-lg px-3 py-2" />
            <input name="password" type="password" required placeholder="Password" className="border rounded-lg px-3 py-2" />
          </div>
          <button className="px-4 py-2 bg-blue-600 text-white rounded-lg">Sign in</button>
        </form>
      )}

      {session && (
        <section className="bg-white p-6 rounded-xl shadow-sm space-y-4">
          <div className="font-semibold text-slate-900">Pending Requests</div>
          {pending.length === 0 && <div className="text-sm text-slate-500">No pending items.</div>}
          <div className="grid gap-3">
            {pending.map((req) => (
              <div key={req.id} className="border rounded-lg p-4 flex items-center justify-between">
                <div>
                  <div className="font-semibold">{req.title}</div>
                  <div className="text-sm text-slate-600">{req.company?.name}</div>
                  {req.rejectionReason ? <div className="text-xs text-red-600">{req.rejectionReason}</div> : null}
                </div>
                <div className="flex gap-2">
                  <button className="px-3 py-2 text-sm bg-blue-600 text-white rounded-lg" onClick={() => takeAction(req.id, 'approve')}>
                    Approve
                  </button>
                  <button className="px-3 py-2 text-sm bg-rose-50 text-rose-700 rounded-lg" onClick={() => takeAction(req.id, 'reject')}>
                    Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
