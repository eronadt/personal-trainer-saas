'use client';

import { useActionState, useEffect, useRef } from 'react';
import { createInvoice } from '@/actions/payments';

const initialState = { success: false, message: '' };

type Student = {
  id: string;
  name: string;
};

export function PaymentForm({ students }: { students: Student[] }) {
  const [state, formAction, pending] = useActionState(createInvoice, initialState);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.success) {
      formRef.current?.reset();
    }
  }, [state.success]);

  return (
    <form ref={formRef} action={formAction} className="mt-4 space-y-3">
      <select
        name="student_id"
        className="w-full rounded-2xl border p-3"
        required
        defaultValue=""
      >
        <option value="" disabled>
          Selecione o aluno
        </option>
        {students.map((student) => (
          <option key={student.id} value={student.id}>
            {student.name}
          </option>
        ))}
      </select>

      <input
        name="amount"
        type="number"
        step="0.01"
        placeholder="Valor"
        className="w-full rounded-2xl border p-3"
        required
      />

      <input
        name="due_date"
        type="date"
        className="w-full rounded-2xl border p-3"
        required
      />

      <select
        name="status"
        className="w-full rounded-2xl border p-3"
        defaultValue="Pendente"
      >
        <option value="Pendente">Pendente</option>
        <option value="Pago">Pago</option>
        <option value="Atrasado">Atrasado</option>
      </select>

      <select
        name="payment_method"
        className="w-full rounded-2xl border p-3"
        defaultValue="pix"
      >
        <option value="pix">Pix</option>
        <option value="link">Link</option>
        <option value="boleto">Boleto</option>
      </select>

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
        {pending ? 'Salvando...' : 'Salvar cobrança'}
      </button>
    </form>
  );
}
