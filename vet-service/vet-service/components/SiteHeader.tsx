// Шапка сайта: навигация зависит от роли текущего пользователя
import Link from 'next/link';
import { getSessionUser } from '@/lib/auth';
import { PawIcon } from './Icons';
import LogoutButton from './LogoutButton';

export default async function SiteHeader() {
  const user = await getSessionUser();

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 text-white">
            <PawIcon className="h-5 w-5" />
          </span>
          <span>
            <span className="block text-base font-bold leading-5 text-slate-900">ВетГид</span>
            <span className="block text-[11px] leading-4 text-slate-500">
              клиники и уход за питомцами
            </span>
          </span>
        </Link>

        <nav className="flex items-center gap-4 text-sm font-medium text-slate-600">
          <Link href="/clinics" className="transition hover:text-emerald-700">
            Клиники
          </Link>
          <Link href="/articles" className="transition hover:text-emerald-700">
            Статьи
          </Link>
        </nav>

        <div className="ml-auto flex items-center gap-3 text-sm">
          {user ? (
            <>
              <Link href="/pets" className="font-medium text-slate-600 transition hover:text-emerald-700">
                Мои питомцы
              </Link>
              {user.role === 'admin' && (
                <Link
                  href="/admin"
                  className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-slate-700"
                >
                  Панель администратора
                </Link>
              )}
              <span className="hidden max-w-56 truncate text-slate-500 sm:block" title={user.fullName}>
                {user.fullName}
              </span>
              <LogoutButton />
            </>
          ) : (
            <>
              <Link href="/login" className="font-medium text-slate-600 transition hover:text-emerald-700">
                Вход
              </Link>
              <Link href="/register" className="btn-primary">
                Регистрация
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
