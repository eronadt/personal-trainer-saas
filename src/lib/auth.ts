import { createClient } from '@/lib/supabase-server';

export async function ensureProfile() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) throw new Error('Usuário não autenticado');

  const { data: profile } = await supabase
    .from('profiles')
    .select('id')
    .eq('id', user.id)
    .maybeSingle();

  if (!profile) {
    const fallbackName = user.email?.split('@')[0] ?? 'Personal';

    const { error } = await supabase.from('profiles').insert({
      id: user.id,
      owner_name: fallbackName,
      business_name: 'Meu Studio',
      city: '',
      reminder_tone: 'direto',
      payment_link: '',
    });

    if (error) throw new Error(error.message);
  }

  return user;
}
