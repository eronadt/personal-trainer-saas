import Link from 'next/link';
import { LogoutButton } from './logout-button';

const links = [
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/students', label: 'Alunos' },
  { href: '/payments', label: 'Cobranças' },
  { href: '/sessions', label: 'Sessões' },
  { href: '/settings', label: 'Configurações' },
];

export function DashboardShell({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-slate-50">
      <div className="mx-auto grid max-w-7xl gap-6 p-6 lg:grid-cols-[240px_1fr]">
        <aside className="rounded-3xl border bg-white p-4">
          <p className="px-3 text-lg font-semibold">Personal SaaS</p>
          <nav className="mt-4 space-y-1">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="block rounded-2xl px-3 py-2 text-sm text-slate-700 hover:bg-slate-100"
              >
                {link.label}
              </Link>
            ))}
          </nav>
          <div className="mt-4">
            <LogoutButton />
          </div>
        </aside>

        <main className="space-y-6">
          <div className="rounded-3xl border bg-white p-6">
            <h1 className="text-3xl font-semibold tracking-tight">{title}</h1>
          </div>
          {children}
        </main>
      </div>
    </div>
  );
}
