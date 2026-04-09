'use client';

import { useActionState } from 'react';
import { updateProfileSettings } from '@/actions/settings';

const initialSettingsState = { success: false, message: '' };

type Profile = {
  owner_name?: string | null;
  business_name?: string | null;
  city?: string | null;
  reminder_tone?: string | null;
  payment_link?: string | null;
};

export function SettingsForm({ profile }: { profile: Profile | null }) {
  const [state, formAction, pending] = useActionState(
    updateProfileSettings,
    initialSettingsState
  );

  return (
    <form action={formAction} className="mt-6 grid gap-4 md:grid-cols-2">
      <div className="space-y-2">
        <label className="text-sm font-medium text-slate-700">Seu nome</label>
        <input
          name="owner_name"
          defaultValue={profile?.owner_name ?? ''}
          placeholder="Ex.: Pedro Personal"
          className="w-full rounded-2xl border p-3"
        />
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium text-slate-700">Nome do negócio</label>
        <input
          name="business_name"
          defaultValue={profile?.business_name ?? ''}
          placeholder="Ex.: Studio do Personal"
          className="w-full rounded-2xl border p-3"
        />
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium text-slate-700">Cidade</label>
        <input
          name="city"
          defaultValue={profile?.city ?? ''}
          placeholder="Ex.: Fortaleza"
          className="w-full rounded-2xl border p-3"
        />
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium text-slate-700">Tom da cobrança</label>
        <select
          name="reminder_tone"
          defaultValue={profile?.reminder_tone ?? 'direto'}
          className="w-full rounded-2xl border p-3"
        >
          <option value="leve">Leve</option>
          <option value="direto">Direto</option>
          <option value="consultivo">Consultivo</option>
        </select>
      </div>

      <div className="space-y-2 md:col-span-2">
        <label className="text-sm font-medium text-slate-700">Link de pagamento</label>
        <input
          name="payment_link"
          defaultValue={profile?.payment_link ?? ''}
          placeholder="https://seulinkdepagamento.com"
          className="w-full rounded-2xl border p-3"
        />
      </div>

      {state.message ? (
        <div
          className={`rounded-2xl p-3 text-sm md:col-span-2 ${
            state.success
              ? 'border border-green-200 bg-green-50 text-green-700'
              : 'border border-red-200 bg-red-50 text-red-700'
          }`}
        >
          {state.message}
        </div>
      ) : null}

      <div className="md:col-span-2">
        <button
          disabled={pending}
          className="w-full rounded-2xl bg-black p-3 text-white disabled:opacity-60"
        >
          {pending ? 'Salvando...' : 'Salvar configurações'}
        </button>
      </div>
    </form>
  );
}
