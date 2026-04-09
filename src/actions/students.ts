'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase-server';
import type { ActionState } from '@/lib/action-state';

function buildDueDateFromDay(dueDay: number) {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();

  const safeDay = Math.min(Math.max(dueDay, 1), 28);
  const candidate = new Date(year, month, safeDay);

  if (candidate < now) {
    return new Date(year, month + 1, safeDay);
  }

  return candidate;
}

function formatDateToISO(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export async function createStudent(
  prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, message: 'Usuário não autenticado.' };
  }

  const name = String(formData.get('name') || '').trim();
  const phone = String(formData.get('phone') || '').trim();
  const plan = String(formData.get('plan') || '').trim();
  const price = Number(formData.get('price') || 0);
  const dueDay = Number(formData.get('due_day') || 1);
  const status = String(formData.get('status') || 'Ativo');
  const notes = String(formData.get('notes') || '').trim();

  if (!name || !price) {
    return { success: false, message: 'Preencha pelo menos nome e valor.' };
  }

  const { data: student, error: studentError } = await supabase
    .from('students')
    .insert({
      profile_id: user.id,
      name,
      phone,
      plan,
      price,
      due_day: dueDay,
      status,
      notes,
    })
    .select('id, price, due_day')
    .single();

  if (studentError) {
    return { success: false, message: studentError.message };
  }

  const dueDate = formatDateToISO(buildDueDateFromDay(student.due_day || 1));

  const { data: existingInvoice, error: existingInvoiceError } = await supabase
    .from('invoices')
    .select('id')
    .eq('profile_id', user.id)
    .eq('student_id', student.id)
    .eq('due_date', dueDate)
    .in('status', ['Pendente', 'Atrasado'])
    .maybeSingle();

  if (existingInvoiceError) {
    return { success: false, message: existingInvoiceError.message };
  }

  if (!existingInvoice) {
    const { error: invoiceError } = await supabase.from('invoices').insert({
      profile_id: user.id,
      student_id: student.id,
      amount: Number(student.price || 0),
      due_date: dueDate,
      status: 'Pendente',
      payment_method: 'pix',
    });

    if (invoiceError) {
      return { success: false, message: invoiceError.message };
    }
  }

  revalidatePath('/students');
  revalidatePath('/payments');
  revalidatePath('/dashboard');

  return { success: true, message: 'Aluno criado com sucesso.' };
}

export async function updateStudentStatus(formData: FormData) {
  const supabase = await createClient();

  const id = String(formData.get('id') || '');
  const status = String(formData.get('status') || '');

  const { error } = await supabase
    .from('students')
    .update({ status })
    .eq('id', id);

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath('/students');
  revalidatePath('/dashboard');
}

export async function updateStudent(
  prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, message: 'Usuário não autenticado.' };
  }

  const id = String(formData.get('id') || '');
  const name = String(formData.get('name') || '').trim();
  const phone = String(formData.get('phone') || '').trim();
  const plan = String(formData.get('plan') || '').trim();
  const price = Number(formData.get('price') || 0);
  const dueDay = Number(formData.get('due_day') || 1);
  const status = String(formData.get('status') || 'Ativo');
  const notes = String(formData.get('notes') || '').trim();

  if (!id || !name || !price) {
    return { success: false, message: 'Preencha os campos obrigatórios.' };
  }

  const { error } = await supabase
    .from('students')
    .update({
      name,
      phone,
      plan,
      price,
      due_day: dueDay,
      status,
      notes,
    })
    .eq('id', id)
    .eq('profile_id', user.id);

  if (error) {
    return { success: false, message: error.message };
  }

  revalidatePath('/students');
  revalidatePath('/dashboard');
  revalidatePath('/payments');

  return { success: true, message: 'Aluno atualizado com sucesso.' };
}

export async function deleteStudent(formData: FormData) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error('Usuário não autenticado.');
  }

  const id = String(formData.get('id') || '');

  await supabase.from('invoices').delete().eq('student_id', id).eq('profile_id', user.id);
  await supabase.from('sessions').delete().eq('student_id', id).eq('profile_id', user.id);

  const { error } = await supabase
    .from('students')
    .delete()
    .eq('id', id)
    .eq('profile_id', user.id);

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath('/students');
  revalidatePath('/dashboard');
  revalidatePath('/payments');
  revalidatePath('/sessions');
}
