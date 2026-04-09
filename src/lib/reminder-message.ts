type Profile = {
  owner_name: string | null;
  business_name: string | null;
  reminder_tone: string | null;
  payment_link: string | null;
};

type Invoice = {
  amount: number | string;
  due_date: string;
  status: string;
  students?: {
    name?: string | null;
  } | null;
};

function money(value: number) {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
}

export function buildReminderMessage(profile: Profile, invoice?: Invoice | null) {
  if (!invoice) {
    return 'Sem cobranças pendentes ou atrasadas no momento.';
  }

  const studentName = invoice.students?.name || 'seu aluno';
  const amount = money(Number(invoice.amount || 0));
  const dueDate = invoice.due_date;
  const paymentLink = profile.payment_link || '[adicione seu link de pagamento em Configurações]';
  const businessName = profile.business_name || 'seu plano';
  const tone = profile.reminder_tone || 'direto';

  if (tone === 'leve') {
    return `Oi, ${studentName}. Tudo bem? Passando só para te lembrar da cobrança de ${amount}, com vencimento em ${dueDate}. Para facilitar, segue o link de pagamento: ${paymentLink}`;
  }

  if (tone === 'consultivo') {
    return `Olá, ${studentName}. Passei para alinhar a cobrança referente a ${businessName}, no valor de ${amount}, com vencimento em ${dueDate}. Para facilitar seu pagamento, segue o link: ${paymentLink}. Qualquer ajuste, me chama.`;
  }

  return `Oi, ${studentName}. Passando para lembrar da sua cobrança de ${amount}, com vencimento em ${dueDate}. Para facilitar, segue o link de pagamento: ${paymentLink}`;
}
