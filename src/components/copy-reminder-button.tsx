'use client';

import { useState } from 'react';

export function CopyReminderButton({ message }: { message: string }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);

      setTimeout(() => {
        setCopied(false);
      }, 1800);
    } catch {
      setCopied(false);
    }
  }

  return (
    <button
      onClick={handleCopy}
      className="rounded-2xl bg-black px-4 py-2 text-sm text-white"
      type="button"
    >
      {copied ? 'Copiado' : 'Copiar mensagem'}
    </button>
  );
}
