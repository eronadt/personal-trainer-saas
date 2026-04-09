import { DashboardShell } from '@/components/dashboard-shell';
import { SettingsForm } from '@/components/settings-form';
import { createClient } from '@/lib/supabase-server';
import { ensureProfile } from '@/lib/auth';

export default async function SettingsPage() {
  const user = await ensureProfile();
  const supabase = await createClient();

  const { data: profile, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single();

  if (error) {
    return (
      <DashboardShell title="Configurações">
        <div className="rounded-3xl border bg-white p-6 text-red-600">
          Erro ao carregar configurações: {error.message}
        </div>
      </DashboardShell>
    );
  }

  return (
    <DashboardShell title="Configurações">
      <div className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
        <section className="rounded-3xl border bg-white p-6">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full border px-3 py-1 text-xs text-slate-600">
              Perfil do negócio
            </span>
            <span className="rounded-full bg-slate-900 px-3 py-1 text-xs text-white">
              Personalização
            </span>
          </div>

          <h2 className="mt-4 text-3xl font-semibold tracking-tight">
            Ajuste a identidade e a rotina do seu negócio
          </h2>

          <p className="mt-2 max-w-2xl text-sm text-slate-600">
            Essas configurações alimentam seu dashboard, seus lembretes de cobrança
            e a forma como o sistema se adapta ao seu dia a dia.
          </p>
        </section>

        <section className="rounded-3xl border bg-white p-6">
          <h3 className="text-sm font-medium text-slate-500">Resumo atual</h3>

          <div className="mt-4 space-y-2 text-sm text-slate-600">
            <p><span className="font-medium text-slate-900">Seu nome:</span> {profile?.owner_name || '-'}</p>
            <p><span className="font-medium text-slate-900">Negócio:</span> {profile?.business_name || '-'}</p>
            <p><span className="font-medium text-slate-900">Cidade:</span> {profile?.city || '-'}</p>
            <p><span className="font-medium text-slate-900">Tom:</span> {profile?.reminder_tone || '-'}</p>
            <p className="break-all">
              <span className="font-medium text-slate-900">Link:</span> {profile?.payment_link || '-'}
            </p>
          </div>
        </section>
      </div>

      <section className="rounded-3xl border bg-white p-6">
        <h3 className="text-lg font-semibold">Dados do negócio</h3>
        <p className="mt-1 text-sm text-slate-500">
          Atualize as informações que o sistema vai usar nas telas e mensagens.
        </p>

        <SettingsForm profile={profile} />
      </section>
    </DashboardShell>
  );
}
