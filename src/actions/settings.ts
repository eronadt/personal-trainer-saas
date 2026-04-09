'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase-server';
import type { ActionState } from '@/lib/action-state';

export async function updateProfileSettings(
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

  const payload = {
    owner_name: String(formData.get('owner_name') || '').trim(),
    business_name: String(formData.get('business_name') || '').trim(),
    city: String(formData.get('city') || '').trim(),
    reminder_tone: String(formData.get('reminder_tone') || 'direto'),
    payment_link: String(formData.get('payment_link') || '').trim(),
  };

  const { error } = await supabase
    .from('profiles')
    .update(payload)
    .eq('id', user.id);

  if (error) {
    return { success: false, message: error.message };
  }

  revalidatePath('/settings');
  revalidatePath('/dashboard');

  return { success: true, message: 'Configurações salvas com sucesso.' };
}
