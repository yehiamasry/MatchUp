export default function LandingPage() {
  return (
    <div className="space-y-8">
      <section className="bg-white shadow-sm rounded-xl p-8">
        <h1 className="text-3xl font-bold text-slate-900">ShiftSphere Web Portal</h1>
        <p className="mt-4 text-lg text-slate-600">
          Connect with the same ShiftSphere platform used by your mobile team. Create staffing requests and collaborate with admins in real time.
        </p>
        <div className="mt-6 flex flex-wrap gap-4">
          <a className="px-4 py-2 rounded-lg bg-blue-600 text-white font-semibold" href="/company">Company Login</a>
          <a className="px-4 py-2 rounded-lg border border-blue-100 text-blue-700 font-semibold" href="/admin">Admin Login</a>
        </div>
      </section>
      <section className="grid md:grid-cols-3 gap-6">
        {[
          {
            title: 'Shared Database',
            text: 'Built to work with the existing ShiftSphere PostgreSQL data model, so mobile and web stay in sync.',
          },
          {
            title: 'Request Lifecycle',
            text: 'Draft, submit, approve, or reject with reasons. Full visibility for both companies and admins.',
          },
          {
            title: 'Audit Ready',
            text: 'Action history is captured to help keep changes transparent.',
          },
        ].map((item) => (
          <div key={item.title} className="bg-white shadow-sm rounded-xl p-6">
            <h3 className="font-semibold text-lg text-slate-900">{item.title}</h3>
            <p className="mt-2 text-sm text-slate-600">{item.text}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
