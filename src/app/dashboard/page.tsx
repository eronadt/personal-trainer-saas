import { DashboardShell } from '@/components/dashboard-shell';
import { CopyReminderButton } from '@/components/copy-reminder-button';
import { WhatsAppReminderButton } from '@/components/whatsapp-reminder-button';
import { createClient } from '@/lib/supabase-server';
import { ensureProfile } from '@/lib/auth';
import { buildReminderMessage } from '@/lib/reminder-message';

function money(value: number) {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
}

function statusClass(status: string) {
  if (status === 'Pago' || status === 'Ativo' || status === 'Confirmado') {
    return 'bg-slate-900 text-white';
  }

  if (status === 'Atrasado' || status === 'Cancelado') {
    return 'bg-red-100 text-red-700';
  }

  return 'bg-slate-100 text-slate-700';
}

export default async function DashboardPage() {
  const user = await ensureProfile();
  const supabase = await createClient();

  const [{ data: profile }, { data: students }, { data: invoices }, { data: sessions }] =
    await Promise.all([
      supabase.from('profiles').select('*').eq('id', user.id).single(),
      supabase.from('students').select('*').eq('profile_id', user.id),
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
            name,
            phone
          )
        `)
        .eq('profile_id', user.id)
        .order('due_date', { ascending: true }),
      supabase
        .from('sessions')
        .select(`
          id,
          session_date,
          session_time,
          status,
          student_id,
          students (
            name
          )
        `)
        .eq('profile_id', user.id)
        .order('session_date', { ascending: true }),
    ]);

  const activeStudents = students?.filter((s) => s.status === 'Ativo').length ?? 0;
  const received =
    invoices?.filter((i) => i.status === 'Pago').reduce((sum, i) => sum + Number(i.amount), 0) ?? 0;
  const pending =
    invoices?.filter((i) => i.status !== 'Pago').reduce((sum, i) => sum + Number(i.amount), 0) ?? 0;
  const overdue = invoices?.filter((i) => i.status === 'Atrasado').length ?? 0;



  return (
    <DashboardShell title={`Olá, ${profile?.owner_name || 'Personal'}`}>
      <div className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
        <section className="rounded-3xl border bg-white p-6">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full border px-3 py-1 text-xs text-slate-600">
              Dashboard SaaS
            </span>
            <span className="rounded-full bg-slate-900 px-3 py-1 text-xs text-white">
              Operação diária
            </span>
          </div>

          <h2 className="mt-4 text-3xl font-semibold tracking-tight">
            Seu painel de controle do dia a dia
          </h2>

          <p className="mt-2 max-w-2xl text-sm text-slate-600">
            Visualize alunos, cobranças, agenda e o que está travando seu caixa em um só lugar.
          </p>
        </section>

        <section className="rounded-3xl border bg-white p-6">
          <h3 className="text-sm font-medium text-slate-500">Resumo do negócio</h3>

          <div className="mt-4 space-y-2 text-sm text-slate-600">
            <p>
              <span className="font-medium text-slate-900">Negócio:</span>{' '}
              {profile?.business_name || '-'}
            </p>
            <p>
              <span className="font-medium text-slate-900">Cidade:</span>{' '}
              {profile?.city || '-'}
            </p>
            <p>
              <span className="font-medium text-slate-900">Tom da cobrança:</span>{' '}
              {profile?.reminder_tone || '-'}
            </p>
            <p className="break-all">
              <span className="font-medium text-slate-900">Link de pagamento:</span>{' '}
              {profile?.payment_link || '-'}
            </p>
          </div>
        </section>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <MetricCard title="Alunos ativos" value={String(activeStudents)} />
        <MetricCard title="Recebido" value={money(received)} />
        <MetricCard title="A receber" value={money(pending)} />
        <MetricCard title="Atrasados" value={String(overdue)} />
      </div>

      <div className="grid gap-4 lg:grid-cols-1">

        <section className="rounded-3xl border bg-white p-6">
          <h3 className="text-lg font-semibold">Visão geral</h3>
          <div className="mt-4 space-y-3 text-sm text-slate-600">
            <div className="rounded-2xl border p-4">
              Total de alunos: <span className="font-medium text-slate-900">{students?.length ?? 0}</span>
            </div>
            <div className="rounded-2xl border p-4">
              Total de cobranças: <span className="font-medium text-slate-900">{invoices?.length ?? 0}</span>
            </div>
            <div className="rounded-2xl border p-4">
              Total de sessões: <span className="font-medium text-slate-900">{sessions?.length ?? 0}</span>
            </div>
          </div>
        </section>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="rounded-3xl border bg-white p-6">
          <h3 className="text-lg font-semibold">Próximas cobranças</h3>
          <div className="mt-4 space-y-3">
            {invoices?.slice(0, 5).map((invoice) => {
              const invoiceMessage = buildReminderMessage(profile, invoice as any);

              return (
                <div
                  key={invoice.id}
                  className="flex flex-col gap-3 rounded-2xl border p-4"
                >
                  <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                    <div>
                      <p className="font-medium">{(invoice.students as any)?.name || 'Aluno'}</p>
                      <p className="text-sm text-slate-600">
                        {money(Number(invoice.amount))} • Vencimento: {invoice.due_date}
                      </p>
                    </div>

                    <span className={`rounded-full px-3 py-1 text-xs ${statusClass(invoice.status)}`}>
                      {invoice.status}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-2 mt-2 border-t pt-3">
                    <CopyReminderButton message={invoiceMessage} />
                    <WhatsAppReminderButton
                      phone={(invoice.students as any)?.phone}
                      message={invoiceMessage}
                    />
                  </div>
                </div>
              );
            })}

            {!invoices?.length && (
              <div className="rounded-2xl border border-dashed p-8 text-center text-sm text-slate-500">
                Nenhuma cobrança cadastrada ainda.
              </div>
            )}
          </div>
        </section>

        <section className="rounded-3xl border bg-white p-6">
          <h3 className="text-lg font-semibold">Próximas sessões</h3>
          <div className="mt-4 space-y-3">
            {sessions?.slice(0, 5).map((session) => (
              <div
                key={session.id}
                className="flex flex-col gap-3 rounded-2xl border p-4 md:flex-row md:items-center md:justify-between"
              >
                <div>
                  <p className="font-medium">{(session.students as any)?.name || 'Aluno'}</p>
                  <p className="text-sm text-slate-600">
                    {session.session_date} • {session.session_time}
                  </p>
                </div>

                <span className={`rounded-full px-3 py-1 text-xs ${statusClass(session.status)}`}>
                  {session.status}
                </span>
              </div>
            ))}

            {!sessions?.length && (
              <div className="rounded-2xl border border-dashed p-8 text-center text-sm text-slate-500">
                Nenhuma sessão cadastrada ainda.
              </div>
            )}
          </div>
        </section>
      </div>
    </DashboardShell>
  );
}

function MetricCard({ title, value }: { title: string; value: string }) {
  return (
    <div className="rounded-3xl border bg-white p-5">
      <p className="text-sm text-slate-500">{title}</p>
      <p className="mt-2 text-2xl font-semibold tracking-tight">{value}</p>
    </div>
  );
}
