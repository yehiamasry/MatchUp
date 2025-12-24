import './globals.css';
import { ReactNode } from 'react';
import { NextAuthProvider } from '@/components/session-provider';

export const metadata = {
  title: 'ShiftSphere Portal',
  description: 'Event staffing portal for companies and admins.',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-50 text-slate-900">
        <NextAuthProvider>
          <div className="min-h-screen flex flex-col">
            <header className="border-b bg-white">
              <div className="mx-auto max-w-6xl px-6 py-4 flex items-center justify-between">
                <div className="text-xl font-semibold text-blue-600">ShiftSphere Portal</div>
                <nav className="text-sm font-medium text-slate-700 space-x-6">
                  <a href="/company">Company Portal</a>
                  <a href="/admin">Admin Portal</a>
                </nav>
              </div>
            </header>
            <main className="flex-1 mx-auto w-full max-w-6xl px-6 py-8">{children}</main>
            <footer className="border-t bg-white">
              <div className="mx-auto max-w-6xl px-6 py-4 text-sm text-slate-500">
                © {new Date().getFullYear()} ShiftSphere. All rights reserved.
              </div>
            </footer>
          </div>
        </NextAuthProvider>
      </body>
    </html>
  );
}
