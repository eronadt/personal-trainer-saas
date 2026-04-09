'use client';

function normalizeBrazilPhone(value?: string | null) {
  if (!value) return '';

  let digits = value.replace(/\D/g, '');

  // Se vier com 55 no início, mantém.
  if (digits.startsWith('55')) {
    return digits;
  }

  // Se vier só com DDD + número, adiciona 55.
  if (digits.length >= 10 && digits.length <= 11) {
    return `55${digits}`;
  }

  return digits;
}

export function WhatsAppReminderButton({
  phone,
  message,
}: {
  phone?: string | null;
  message: string;
}) {
  function handleOpenWhatsApp() {
    const cleanPhone = normalizeBrazilPhone(phone);

    if (!cleanPhone || cleanPhone.length < 12) {
      alert('Esse aluno não tem um número válido de WhatsApp cadastrado.');
      return;
    }

    const encodedMessage = encodeURIComponent(message);
    const url = `https://wa.me/${cleanPhone}?text=${encodedMessage}`;

    window.open(url, '_blank');
  }

  return (
    <button
      onClick={handleOpenWhatsApp}
      type="button"
      className="rounded-2xl border px-4 py-2 text-sm"
    >
      Abrir WhatsApp
    </button>
  );
}
