import { DashboardShell } from '@/components/dashboard-shell';
import { SessionForm } from '@/components/session-form';
import { createClient } from '@/lib/supabase-server';
import { ensureProfile } from '@/lib/auth';
import { updateSessionStatus } from '@/actions/sessions';

function statusClass(status: string) {
  if (status === 'Confirmado') return 'bg-slate-900 text-white';
  if (status === 'Cancelado') return 'bg-red-100 text-red-700';
  return 'bg-slate-100 text-slate-700';
}

export default async function SessionsPage() {
  const user = await ensureProfile();
  const supabase = await createClient();

  const [{ data: students, error: studentsError }, { data: sessions, error: sessionsError }] =
    await Promise.all([
      supabase.from('students').select('id, name').eq('profile_id', user.id).order('name'),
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

  if (studentsError || sessionsError) {
    return (
      <DashboardShell title="Sessões">
        <div className="rounded-3xl border bg-white p-6 text-red-600">
          Erro ao carregar sessões.
        </div>
      </DashboardShell>
    );
  }

  const totalConfirmed = sessions?.filter((session) => session.status === 'Confirmado').length ?? 0;
  const totalPending = sessions?.filter((session) => session.status === 'Pendente').length ?? 0;
  const totalCancelled = sessions?.filter((session) => session.status === 'Cancelado').length ?? 0;

  return (
    <DashboardShell title="Sessões">
      <div className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
        <section className="rounded-3xl border bg-white p-6">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full border px-3 py-1 text-xs text-slate-600">
              Agenda
            </span>
            <span className="rounded-full bg-slate-900 px-3 py-1 text-xs text-white">
              Operação diária
            </span>
          </div>

          <h2 className="mt-4 text-3xl font-semibold tracking-tight">
            Organize sua agenda de treinos sem depender do improviso
          </h2>

          <p className="mt-2 max-w-2xl text-sm text-slate-600">
            Cadastre sessões, acompanhe o status de cada treino e tenha mais controle sobre sua rotina.
          </p>
        </section>

        <section className="rounded-3xl border bg-white p-6">
          <h3 className="text-sm font-medium text-slate-500">Resumo da agenda</h3>

          <div className="mt-4 space-y-3">
            <div className="rounded-2xl border p-4">
              <p className="text-sm text-slate-500">Confirmadas</p>
              <p className="mt-1 text-xl font-semibold">{totalConfirmed}</p>
            </div>

            <div className="rounded-2xl border p-4">
              <p className="text-sm text-slate-500">Pendentes</p>
              <p className="mt-1 text-xl font-semibold">{totalPending}</p>
            </div>

            <div className="rounded-2xl border p-4">
              <p className="text-sm text-slate-500">Canceladas</p>
              <p className="mt-1 text-xl font-semibold">{totalCancelled}</p>
            </div>
          </div>
        </section>
      </div>

      <div className="grid gap-6 lg:grid-cols-[380px_1fr]">
        <section className="rounded-3xl border bg-white p-6">
          <h3 className="text-lg font-semibold">Nova sessão</h3>
          <p className="mt-1 text-sm text-slate-500">
            Vincule o treino a um aluno e marque data, hora e status.
          </p>

          <SessionForm students={students ?? []} />
        </section>

        <section className="rounded-3xl border bg-white p-6">
          <h3 className="text-lg font-semibold">Agenda de sessões</h3>
          <p className="mt-1 text-sm text-slate-500">
            Atualize o status dos treinos e acompanhe sua operação.
          </p>

          <div className="mt-4 space-y-3">
            {sessions?.map((session) => (
              <div key={session.id} className="rounded-2xl border p-4">
                <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                  <div>
                    <p className="font-medium">{(session.students as any)?.name ?? 'Aluno'}</p>
                    <p className="text-sm text-slate-600">
                      {session.session_date} • {session.session_time}
                    </p>
                  </div>

                  <div className="flex flex-col gap-2 md:items-end">
                    <span
                      className={`w-fit rounded-full px-3 py-1 text-xs ${statusClass(session.status)}`}
                    >
                      {session.status}
                    </span>

                    <form action={updateSessionStatus} className="flex items-center gap-2">
                      <input type="hidden" name="id" value={session.id} />
                      <select
                        name="status"
                        defaultValue={session.status}
                        className="rounded-xl border p-2 text-sm"
                      >
                        <option value="Confirmado">Confirmado</option>
                        <option value="Pendente">Pendente</option>
                        <option value="Cancelado">Cancelado</option>
                      </select>
                      <button className="rounded-xl border px-3 py-2 text-sm">
                        Atualizar
                      </button>
                    </form>
                  </div>
                </div>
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
