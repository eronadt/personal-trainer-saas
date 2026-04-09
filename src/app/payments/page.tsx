import { DashboardShell } from '@/components/dashboard-shell';
import { PaymentForm } from '@/components/payment-form';
import { PaymentList } from '@/components/payment-list';
import { createClient } from '@/lib/supabase-server';
import { ensureProfile } from '@/lib/auth';

function money(value: number) {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
}

export default async function PaymentsPage() {
  const user = await ensureProfile();
  const supabase = await createClient();

  const [{ data: students, error: studentsError }, { data: invoices, error: invoicesError }] =
    await Promise.all([
      supabase.from('students').select('id, name').eq('profile_id', user.id).order('name'),
      supabase
        .from('invoices')
        .select(`
          id,
          amount,
          due_date,
          status,
          payment_method,
          student_id,
          students (
            name
          )
        `)
        .eq('profile_id', user.id)
        .order('created_at', { ascending: false }),
    ]);

  if (studentsError || invoicesError) {
    return (
      <DashboardShell title="Cobranças">
        <div className="rounded-3xl border bg-white p-6 text-red-600">
          Erro ao carregar cobranças.
        </div>
      </DashboardShell>
    );
  }

  const totalPaid =
    invoices?.filter((invoice) => invoice.status === 'Pago').reduce((sum, invoice) => {
      return sum + Number(invoice.amount);
    }, 0) ?? 0;

  const totalPending =
    invoices?.filter((invoice) => invoice.status === 'Pendente').reduce((sum, invoice) => {
      return sum + Number(invoice.amount);
    }, 0) ?? 0;

  const totalOverdue =
    invoices?.filter((invoice) => invoice.status === 'Atrasado').reduce((sum, invoice) => {
      return sum + Number(invoice.amount);
    }, 0) ?? 0;

  return (
    <DashboardShell title="Cobranças">
      <div className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
        <section className="rounded-3xl border bg-white p-6">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full border px-3 py-1 text-xs text-slate-600">
              Financeiro
            </span>
            <span className="rounded-full bg-slate-900 px-3 py-1 text-xs text-white">
              Controle de caixa
            </span>
          </div>

          <h2 className="mt-4 text-3xl font-semibold tracking-tight">
            Veja onde o dinheiro entrou e onde ele travou
          </h2>

          <p className="mt-2 max-w-2xl text-sm text-slate-600">
            Cadastre cobranças, acompanhe pendências e atualize o status dos pagamentos sem depender de planilha.
          </p>
        </section>

        <section className="rounded-3xl border bg-white p-6">
          <h3 className="text-sm font-medium text-slate-500">Resumo financeiro</h3>

          <div className="mt-4 space-y-3">
            <div className="rounded-2xl border p-4">
              <p className="text-sm text-slate-500">Recebido</p>
              <p className="mt-1 text-xl font-semibold">{money(totalPaid)}</p>
            </div>

            <div className="rounded-2xl border p-4">
              <p className="text-sm text-slate-500">Pendente</p>
              <p className="mt-1 text-xl font-semibold">{money(totalPending)}</p>
            </div>

            <div className="rounded-2xl border p-4">
              <p className="text-sm text-slate-500">Atrasado</p>
              <p className="mt-1 text-xl font-semibold">{money(totalOverdue)}</p>
            </div>
          </div>
        </section>
      </div>

      <div className="grid gap-6 lg:grid-cols-[380px_1fr]">
        <section className="rounded-3xl border bg-white p-6">
          <h3 className="text-lg font-semibold">Nova cobrança</h3>
          <p className="mt-1 text-sm text-slate-500">
            Gere uma nova cobrança para um aluno já cadastrado.
          </p>

          <PaymentForm students={students ?? []} />
        </section>

        <section className="rounded-3xl border bg-white p-6">
          <h3 className="text-lg font-semibold">Controle financeiro</h3>
          <p className="mt-1 text-sm text-slate-500">
            Filtre, busque e atualize o status das cobranças.
          </p>

          <div className="mt-4">
            <PaymentList invoices={invoices as any} />
          </div>
        </section>
      </div>
    </DashboardShell>
  );
}
