'use client';

import { useActionState } from 'react';
import { updateStudent } from '@/actions/students';

const initialStudentState = { success: false, message: '' };

type Student = {
  id: string;
  name: string;
  phone: string | null;
  plan: string | null;
  price: number | string | null;
  due_day: number | null;
  status: string | null;
  notes: string | null;
};

export function EditStudentForm({
  student,
  onClose,
}: {
  student: Student;
  onClose: () => void;
}) {
  const [state, formAction, pending] = useActionState(
    updateStudent,
    initialStudentState
  );

  return (
    <form action={formAction} className="space-y-3">
      <input type="hidden" name="id" value={student.id} />

      <input
        name="name"
        defaultValue={student.name}
        placeholder="Nome"
        className="w-full rounded-2xl border p-3"
        required
      />

      <input
        name="phone"
        defaultValue={student.phone ?? ''}
        placeholder="WhatsApp"
        className="w-full rounded-2xl border p-3"
      />

      <input
        name="plan"
        defaultValue={student.plan ?? ''}
        placeholder="Plano"
        className="w-full rounded-2xl border p-3"
      />

      <input
        name="price"
        type="number"
        step="0.01"
        defaultValue={Number(student.price ?? 0)}
        placeholder="Valor"
        className="w-full rounded-2xl border p-3"
        required
      />

      <input
        name="due_day"
        type="number"
        defaultValue={student.due_day ?? 1}
        placeholder="Dia do vencimento"
        className="w-full rounded-2xl border p-3"
      />

      <select
        name="status"
        defaultValue={student.status ?? 'Ativo'}
        className="w-full rounded-2xl border p-3"
      >
        <option value="Ativo">Ativo</option>
        <option value="Pendente">Pendente</option>
        <option value="Cancelado">Cancelado</option>
      </select>

      <textarea
        name="notes"
        defaultValue={student.notes ?? ''}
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

      <div className="flex gap-2">
        <button
          type="button"
          onClick={onClose}
          className="w-full rounded-2xl border p-3"
        >
          Fechar
        </button>

        <button
          disabled={pending}
          className="w-full rounded-2xl bg-black p-3 text-white disabled:opacity-60"
        >
          {pending ? 'Salvando...' : 'Salvar alterações'}
        </button>
      </div>
    </form>
  );
}
