'use client';

import { FormEvent, useEffect, useState } from 'react';
import { signIn, signOut, useSession } from 'next-auth/react';

interface EventRequestDto {
  id: string;
  title: string;
  status: string;
  city: string;
  startAt: string;
  endAt: string;
  rejectionReason?: string | null;
}

export default function CompanyPage() {
  const { data: session } = useSession();
  const [requests, setRequests] = useState<EventRequestDto[]>([]);
  const [form, setForm] = useState({
    title: '',
    description: '',
    city: '',
    venue: '',
    address: '',
    startAt: '',
    endAt: '',
    ushersNeeded: 0,
    teamLeadersNeeded: 0,
    genderPreference: 'ANY',
  });

  const fetchRequests = async () => {
    const res = await fetch('/api/requests');
    if (res.ok) {
      setRequests(await res.json());
    }
  };

  useEffect(() => {
    fetchRequests();
  }, [session]);

  const handleLogin = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    await signIn('credentials', {
      email: formData.get('email'),
      password: formData.get('password'),
      redirect: false,
    });
    fetchRequests();
  };

  const handleCreate = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const res = await fetch('/api/requests', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...form,
        startAt: form.startAt,
        endAt: form.endAt,
        ushersNeeded: Number(form.ushersNeeded),
        teamLeadersNeeded: Number(form.teamLeadersNeeded),
        skillsTags: [],
      }),
    });
    if (res.ok) {
      setForm({
        title: '',
        description: '',
        city: '',
        venue: '',
        address: '',
        startAt: '',
        endAt: '',
        ushersNeeded: 0,
        teamLeadersNeeded: 0,
        genderPreference: 'ANY',
      });
      fetchRequests();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Company Portal</h1>
          <p className="text-slate-600">Create and track your event staffing requests.</p>
        </div>
        {session ? (
          <button className="text-blue-600" onClick={() => signOut()}>Sign out</button>
        ) : null}
      </div>

      {!session && (
        <form className="bg-white p-6 rounded-xl shadow-sm space-y-4" onSubmit={handleLogin}>
          <div className="font-semibold text-slate-900">Login</div>
          <div className="grid gap-4 md:grid-cols-2">
            <input name="email" type="email" required placeholder="Email" className="border rounded-lg px-3 py-2" />
            <input name="password" type="password" required placeholder="Password" className="border rounded-lg px-3 py-2" />
          </div>
          <button className="px-4 py-2 bg-blue-600 text-white rounded-lg">Sign in</button>
        </form>
      )}

      {session && (
        <>
          <form className="bg-white p-6 rounded-xl shadow-sm space-y-4" onSubmit={handleCreate}>
            <div className="font-semibold text-slate-900">Create Request (Draft)</div>
            <div className="grid md:grid-cols-2 gap-4">
              <input className="border rounded-lg px-3 py-2" placeholder="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
              <input className="border rounded-lg px-3 py-2" placeholder="City" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} required />
              <input className="border rounded-lg px-3 py-2" placeholder="Venue" value={form.venue} onChange={(e) => setForm({ ...form, venue: e.target.value })} required />
              <input className="border rounded-lg px-3 py-2" placeholder="Address" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} required />
              <input type="datetime-local" className="border rounded-lg px-3 py-2" value={form.startAt} onChange={(e) => setForm({ ...form, startAt: e.target.value })} required />
              <input type="datetime-local" className="border rounded-lg px-3 py-2" value={form.endAt} onChange={(e) => setForm({ ...form, endAt: e.target.value })} required />
              <input type="number" className="border rounded-lg px-3 py-2" placeholder="Ushers" value={form.ushersNeeded} onChange={(e) => setForm({ ...form, ushersNeeded: Number(e.target.value) })} />
              <input type="number" className="border rounded-lg px-3 py-2" placeholder="Team Leaders" value={form.teamLeadersNeeded} onChange={(e) => setForm({ ...form, teamLeadersNeeded: Number(e.target.value) })} />
            </div>
            <textarea className="border rounded-lg px-3 py-2 w-full" rows={3} placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} required />
            <button className="px-4 py-2 bg-blue-600 text-white rounded-lg">Save Draft</button>
          </form>

          <section className="bg-white p-6 rounded-xl shadow-sm">
            <div className="font-semibold text-slate-900">My Requests</div>
            <div className="mt-4 grid gap-3">
              {requests.map((r) => (
                <div key={r.id} className="border rounded-lg p-4 flex items-center justify-between">
                  <div>
                    <div className="font-semibold">{r.title}</div>
                    <div className="text-sm text-slate-600">{r.city} • {new Date(r.startAt).toLocaleString()}</div>
                    <div className="text-xs mt-1">Status: <span className="font-semibold">{r.status}</span></div>
                    {r.rejectionReason ? <div className="text-xs text-red-600">Rejected: {r.rejectionReason}</div> : null}
                  </div>
                  {r.status === 'DRAFT' || r.status === 'REJECTED' ? (
                    <button
                      onClick={async () => {
                        await fetch(`/api/requests/${r.id}/submit`, {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({ contactName: 'Portal User', contactPhone: '+1 555 111 2222', contactEmail: session?.user?.email }),
                        });
                        fetchRequests();
                      }}
                      className="px-3 py-2 text-sm bg-blue-50 text-blue-700 rounded-lg"
                    >
                      Submit for approval
                    </button>
                  ) : null}
                </div>
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
