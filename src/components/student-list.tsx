'use client';

import { useMemo, useState } from 'react';
import { deleteStudent, updateStudentStatus } from '@/actions/students';
import { EditStudentForm } from '@/components/edit-student-form';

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

export function StudentList({ students }: { students: Student[] }) {
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('Todos');
  const [editingStudentId, setEditingStudentId] = useState<string | null>(null);

  const filteredStudents = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return students.filter((student) => {
      const matchesQuery =
        !normalizedQuery ||
        student.name?.toLowerCase().includes(normalizedQuery) ||
        student.phone?.toLowerCase().includes(normalizedQuery) ||
        student.plan?.toLowerCase().includes(normalizedQuery);

      const matchesStatus =
        statusFilter === 'Todos' || student.status === statusFilter;

      return matchesQuery && matchesStatus;
    });
  }, [students, query, statusFilter]);

  return (
    <div>
      <div className="mb-4 grid gap-3 md:grid-cols-[1fr_180px]">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar por nome, telefone ou plano"
          className="w-full rounded-2xl border p-3"
        />

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="w-full rounded-2xl border p-3"
        >
          <option value="Todos">Todos</option>
          <option value="Ativo">Ativo</option>
          <option value="Pendente">Pendente</option>
          <option value="Cancelado">Cancelado</option>
        </select>
      </div>

      <div className="space-y-3">
        {filteredStudents.map((student) => {
          const isEditing = editingStudentId === student.id;

          return (
            <div key={student.id} className="rounded-2xl border p-4">
              {!isEditing ? (
                <div className="flex flex-col gap-4">
                  <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                    <div>
                      <p className="font-medium">{student.name}</p>
                      <p className="text-sm text-slate-600">
                        {student.plan || 'Sem plano'} • R$ {Number(student.price || 0).toFixed(2)} • vence dia {student.due_day || '-'}
                      </p>
                      <p className="text-xs text-slate-500">
                        {student.phone || 'Sem WhatsApp'}
                      </p>
                      {student.notes ? (
                        <p className="mt-2 text-xs text-slate-500">{student.notes}</p>
                      ) : null}
                    </div>

                    <form action={updateStudentStatus} className="flex items-center gap-2">
                      <input type="hidden" name="id" value={student.id} />
                      <select
                        name="status"
                        defaultValue={student.status || 'Ativo'}
                        className="rounded-xl border p-2 text-sm"
                      >
                        <option value="Ativo">Ativo</option>
                        <option value="Pendente">Pendente</option>
                        <option value="Cancelado">Cancelado</option>
                      </select>
                      <button className="rounded-xl border px-3 py-2 text-sm">
                        Atualizar
                      </button>
                    </form>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingStudentId(student.id)}
                      className="rounded-xl border px-3 py-2 text-sm"
                    >
                      Editar
                    </button>

                    <form action={deleteStudent}>
                      <input type="hidden" name="id" value={student.id} />
                      <button 
                        onClick={(e) => {
                          if (!window.confirm('Tem certeza que deseja apagar esse aluno e todas as suas sessões e cobranças?')) {
                            e.preventDefault();
                          }
                        }}
                        className="rounded-xl border border-red-200 px-3 py-2 text-sm text-red-700"
                      >
                        Apagar
                      </button>
                    </form>
                  </div>
                </div>
              ) : (
                <EditStudentForm
                  student={student}
                  onClose={() => setEditingStudentId(null)}
                />
              )}
            </div>
          );
        })}

        {!filteredStudents.length && (
          <div className="rounded-2xl border border-dashed p-8 text-center text-sm text-slate-500">
            Nenhum aluno encontrado com esse filtro.
          </div>
        )}
      </div>
    </div>
  );
}
