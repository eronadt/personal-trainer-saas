'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase-client';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const supabase = createClient();
  const router = useRouter();

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const lastEmail = localStorage.getItem('last_email');
    if (lastEmail) setEmail(lastEmail);
  }, []);

  async function handleSubmit() {
    setError('');
    setMessage('');
    setLoading(true);

    try {
      if (mode === 'register') {
        const { error: signUpError } = await supabase.auth.signUp({
          email,
          password,
        });

        if (signUpError) {
          setError(signUpError.message);
          return;
        }

        const { error: signInError } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (signInError) {
          setMessage('Conta criada. Agora faça login com seu email e senha.');
          setMode('login');
          return;
        }

        localStorage.setItem('last_email', email);
        router.replace('/dashboard');
        router.refresh();
        return;
      }

      const { error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (signInError) {
        setError(signInError.message);
        return;
      }

      localStorage.setItem('last_email', email);
      router.replace('/dashboard');
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  async function handleResetPassword() {
    setError('');
    setMessage('');

    if (!email) {
      setError('Digite seu email para redefinir a senha.');
      return;
    }

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: 'http://localhost:3000/login',
    });

    if (error) {
      setError(error.message);
      return;
    }

    setMessage('Enviamos um link de redefinição para seu email.');
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-md items-center p-6">
      <div className="w-full rounded-3xl border bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-semibold">
          {mode === 'login' ? 'Entrar' : 'Criar conta'}
        </h1>

        <div className="mt-4 space-y-3">
          <input
            className="w-full rounded-2xl border p-3"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <input
            className="w-full rounded-2xl border p-3"
            type="password"
            placeholder="Senha"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <button
            className="w-full rounded-2xl bg-black p-3 text-white disabled:opacity-60"
            onClick={handleSubmit}
            disabled={loading}
          >
            {loading
              ? 'Carregando...'
              : mode === 'login'
              ? 'Entrar'
              : 'Criar conta'}
          </button>

          <button
            className="text-sm underline"
            onClick={() => {
              setError('');
              setMessage('');
              setMode(mode === 'login' ? 'register' : 'login');
            }}
          >
            {mode === 'login' ? 'Criar conta' : 'Já tenho conta'}
          </button>

          {mode === 'login' && (
            <button className="text-sm underline" onClick={handleResetPassword}>
              Esqueci minha senha
            </button>
          )}

          {error ? <p className="text-sm text-red-600">{error}</p> : null}
          {message ? <p className="text-sm text-green-600">{message}</p> : null}
        </div>
      </div>
    </main>
  );
}
