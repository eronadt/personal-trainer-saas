'use client';

import { useActionState, useEffect, useRef } from 'react';
import { createStudent } from '@/actions/students';

const initialStudentState = { success: false, message: '' };

export function StudentForm() {
  const [state, formAction, pending] = useActionState(createStudent, initialStudentState);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.success) {
      formRef.current?.reset();
    }
  }, [state.success]);

  return (
    <form ref={formRef} action={formAction} className="mt-4 space-y-3">
      <input
        name="name"
        placeholder="Nome"
        className="w-full rounded-2xl border p-3"
        required
      />

      <input
        name="phone"
        placeholder="WhatsApp"
        className="w-full rounded-2xl border p-3"
      />

      <input
        name="plan"
        placeholder="Plano"
        className="w-full rounded-2xl border p-3"
      />

      <input
        name="price"
        type="number"
        step="0.01"
        placeholder="Valor"
        className="w-full rounded-2xl border p-3"
        required
      />

      <input
        name="due_day"
        type="number"
        placeholder="Dia do vencimento"
        className="w-full rounded-2xl border p-3"
      />

      <select
        name="status"
        className="w-full rounded-2xl border p-3"
        defaultValue="Ativo"
      >
        <option value="Ativo">Ativo</option>
        <option value="Pendente">Pendente</option>
        <option value="Cancelado">Cancelado</option>
      </select>

      <textarea
        name="notes"
        placeholder="Observações"
        className="w-full rounded-2xl border p-3"
        rows={4}
      />

      {state.message ? (
        <div
          className={`rounded-2xl p-3 text-sm ${
            state.success
              ? 'border border-green-200 bg-green-50 text-green-700'
              : 'border border-red-200 bg-red-50 text-red-700'
          }`}
        >
          {state.message}
        </div>
      ) : null}

      <button
        disabled={pending}
        className="w-full rounded-2xl bg-black p-3 text-white disabled:opacity-60"
      >
        {pending ? 'Salvando...' : 'Salvar aluno'}
      </button>
    </form>
  );
}
