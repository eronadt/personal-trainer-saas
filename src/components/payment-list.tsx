'use client';

import { useMemo, useState } from 'react';
import { updateInvoiceStatus } from '@/actions/payments';

type Invoice = {
  id: string;
  amount: number | string;
  due_date: string;
  status: string;
  payment_method: string | null;
  students?: {
    name?: string | null;
  } | null;
};

function money(value: number) {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
}

function statusClass(status: string) {
  if (status === 'Pago') return 'bg-slate-900 text-white';
  if (status === 'Atrasado') return 'bg-red-100 text-red-700';
  return 'bg-slate-100 text-slate-700';
}

export function PaymentList({ invoices }: { invoices: Invoice[] }) {
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('Todos');

  const filteredInvoices = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return invoices.filter((invoice) => {
      const studentName = invoice.students?.name?.toLowerCase() || '';

      const matchesQuery =
        !normalizedQuery ||
        studentName.includes(normalizedQuery) ||
        invoice.payment_method?.toLowerCase().includes(normalizedQuery) ||
        invoice.due_date.toLowerCase().includes(normalizedQuery);

      const matchesStatus =
        statusFilter === 'Todos' || invoice.status === statusFilter;

      return matchesQuery && matchesStatus;
    });
  }, [invoices, query, statusFilter]);

  return (
    <div>
      <div className="mb-4 grid gap-3 md:grid-cols-[1fr_180px]">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar por aluno, método ou vencimento"
          className="w-full rounded-2xl border p-3"
        />

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="w-full rounded-2xl border p-3"
        >
          <option value="Todos">Todos</option>
          <option value="Pago">Pago</option>
          <option value="Pendente">Pendente</option>
          <option value="Atrasado">Atrasado</option>
        </select>
      </div>

      <div className="space-y-3">
        {filteredInvoices.map((invoice) => (
          <div key={invoice.id} className="rounded-2xl border p-4">
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="font-medium">{invoice.students?.name ?? 'Aluno'}</p>
                <p className="text-sm text-slate-600">
                  {money(Number(invoice.amount))} • vence em {invoice.due_date} • {invoice.payment_method}
                </p>
              </div>

              <div className="flex flex-col gap-2 md:items-end">
                <span className={`w-fit rounded-full px-3 py-1 text-xs ${statusClass(invoice.status)}`}>
                  {invoice.status}
                </span>

                <form action={updateInvoiceStatus} className="flex items-center gap-2">
                  <input type="hidden" name="id" value={invoice.id} />
                  <select
                    name="status"
                    defaultValue={invoice.status}
                    className="rounded-xl border p-2 text-sm"
                  >
                    <option value="Pendente">Pendente</option>
                    <option value="Pago">Pago</option>
                    <option value="Atrasado">Atrasado</option>
                  </select>
                  <button className="rounded-xl border px-3 py-2 text-sm">
                    Atualizar
                  </button>
                </form>
              </div>
            </div>
          </div>
        ))}

        {!filteredInvoices.length && (
          <div className="rounded-2xl border border-dashed p-8 text-center text-sm text-slate-500">
            Nenhuma cobrança encontrada com esse filtro.
          </div>
        )}
      </div>
    </div>
  );
}
