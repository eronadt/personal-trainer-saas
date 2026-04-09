import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Personal SaaS',
  description: 'Gestão de alunos, cobranças e agenda',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
