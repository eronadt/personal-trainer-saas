'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase-server';
import type { ActionState } from '@/lib/action-state';

export async function createInvoice(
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

  const studentId = String(formData.get('student_id') || '');
  const amount = Number(formData.get('amount') || 0);
  const dueDate = String(formData.get('due_date') || '');
  const status = String(formData.get('status') || 'Pendente');
  const paymentMethod = String(formData.get('payment_method') || 'pix');

  if (!studentId || !amount || !dueDate) {
    return { success: false, message: 'Preencha aluno, valor e vencimento.' };
  }

  const { data: existingInvoice, error: existingInvoiceError } = await supabase
    .from('invoices')
    .select('id')
    .eq('profile_id', user.id)
    .eq('student_id', studentId)
    .eq('due_date', dueDate)
    .in('status', ['Pendente', 'Atrasado'])
    .maybeSingle();

  if (existingInvoiceError) {
    return { success: false, message: existingInvoiceError.message };
  }

  if (existingInvoice) {
    return {
      success: false,
      message: 'Já existe uma cobrança pendente ou atrasada para esse aluno nessa data.',
    };
  }

  const { error } = await supabase.from('invoices').insert({
    profile_id: user.id,
    student_id: studentId,
    amount,
    due_date: dueDate,
    status,
    payment_method: paymentMethod,
  });

  if (error) {
    return { success: false, message: error.message };
  }

  revalidatePath('/payments');
  revalidatePath('/dashboard');

  return { success: true, message: 'Cobrança criada com sucesso.' };
}

export async function updateInvoiceStatus(formData: FormData) {
  const supabase = await createClient();

  const id = String(formData.get('id') || '');
  const status = String(formData.get('status') || '');

  const { error } = await supabase
    .from('invoices')
    .update({ status })
    .eq('id', id);

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath('/payments');
  revalidatePath('/dashboard');
}
