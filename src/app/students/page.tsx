import { DashboardShell } from '@/components/dashboard-shell';
import { StudentForm } from '@/components/student-form';
import { StudentList } from '@/components/student-list';
import { createClient } from '@/lib/supabase-server';
import { ensureProfile } from '@/lib/auth';

export default async function StudentsPage() {
  const user = await ensureProfile();
  const supabase = await createClient();

  const { data: students, error } = await supabase
    .from('students')
    .select('*')
    .eq('profile_id', user.id)
    .order('created_at', { ascending: false });

  if (error) {
    return (
      <DashboardShell title="Alunos">
        <div className="rounded-3xl border bg-white p-6 text-red-600">
          Erro ao carregar alunos: {error.message}
        </div>
      </DashboardShell>
    );
  }

  return (
    <DashboardShell title="Alunos">
      <div className="grid gap-6 lg:grid-cols-[380px_1fr]">
        <section className="rounded-3xl border bg-white p-6">
          <h2 className="text-lg font-semibold">Novo aluno</h2>
          <StudentForm />
        </section>

        <section className="rounded-3xl border bg-white p-6">
          <h2 className="text-lg font-semibold">Base de alunos</h2>
          <div className="mt-4">
            <StudentList students={students ?? []} />
          </div>
        </section>
      </div>
    </DashboardShell>
  );
}
