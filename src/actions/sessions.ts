'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase-server';
import type { ActionState } from '@/lib/action-state';

export async function createSession(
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
  const sessionDate = String(formData.get('session_date') || '');
  const sessionTime = String(formData.get('session_time') || '');
  const status = String(formData.get('status') || 'Confirmado');

  if (!studentId || !sessionDate || !sessionTime) {
    return { success: false, message: 'Preencha aluno, data e horário.' };
  }

  const { data: existingSession, error: existingSessionError } = await supabase
    .from('sessions')
    .select('id')
    .eq('profile_id', user.id)
    .eq('student_id', studentId)
    .eq('session_date', sessionDate)
    .eq('session_time', sessionTime)
    .maybeSingle();

  if (existingSessionError) {
    return { success: false, message: existingSessionError.message };
  }

  if (existingSession) {
    return {
      success: false,
      message: 'Já existe uma sessão para esse aluno nesse mesmo dia e horário.',
    };
  }

  const { error } = await supabase.from('sessions').insert({
    profile_id: user.id,
    student_id: studentId,
    session_date: sessionDate,
    session_time: sessionTime,
    status,
  });

  if (error) {
    return { success: false, message: error.message };
  }

  revalidatePath('/sessions');
  revalidatePath('/dashboard');

  return { success: true, message: 'Sessão criada com sucesso.' };
}

export async function updateSessionStatus(formData: FormData) {
  const supabase = await createClient();

  const id = String(formData.get('id') || '');
  const status = String(formData.get('status') || '');

  const { error } = await supabase
    .from('sessions')
    .update({ status })
    .eq('id', id);

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath('/sessions');
  revalidatePath('/dashboard');
}
