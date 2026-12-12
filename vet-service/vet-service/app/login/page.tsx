'use client';

// Форма входа в систему
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useState } from 'react';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? 'Не удалось выполнить вход');
        return;
      }
      router.push(data.user?.role === 'admin' ? '/admin' : '/');
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 py-14">
      <div className="card">
        <h1 className="text-xl font-bold text-slate-900">Вход в систему</h1>
        <p className="mt-1 text-sm text-slate-500">
          Введите адрес почты и пароль учётной записи.
        </p>

        <form onSubmit={submit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="email" className="label">
              Адрес почты
            </label>
            <input
              id="email"
              type="email"
              className="input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="user@vetgid.ru"
              required
            />
          </div>
          <div>
            <label htmlFor="password" className="label">
              Пароль
            </label>
            <input
              id="password"
              type="password"
              className="input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
          </div>

          {error && (
            <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </p>
          )}

          <button type="submit" className="btn-primary w-full" disabled={busy}>
            {busy ? 'Проверяем...' : 'Войти'}
          </button>
        </form>

        <p className="mt-5 text-center text-sm text-slate-500">
          Нет учётной записи?{' '}
          <Link href="/register" className="font-medium text-emerald-700 hover:underline">
            Зарегистрируйтесь
          </Link>
        </p>
      </div>

      <div className="card mt-4 bg-slate-50 text-sm leading-6 text-slate-600">
        <p className="font-medium text-slate-800">Демонстрационные учётные записи</p>
        <p>Администратор: admin@vetgid.ru / Admin_2026</p>
        <p>Пользователь: user@vetgid.ru / User_2026</p>
      </div>
    </div>
  );
}
