// Подвал сайта
import Link from 'next/link';

export default function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-slate-200 bg-white">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-3">
        <div>
          <p className="text-base font-bold text-slate-900">ВетГид</p>
          <p className="mt-2 text-sm leading-6 text-slate-500">
            Веб-приложение для поиска ветеринарных клиник и ухода за домашними животными.
            Курсовой проект, Омск, 2026.
          </p>
        </div>
        <div>
          <p className="text-sm font-semibold text-slate-900">Разделы</p>
          <ul className="mt-2 space-y-1.5 text-sm text-slate-500">
            <li>
              <Link href="/clinics" className="transition hover:text-emerald-700">
                Каталог клиник
              </Link>
            </li>
            <li>
              <Link href="/articles" className="transition hover:text-emerald-700">
                Статьи по уходу
              </Link>
            </li>
            <li>
              <Link href="/pets" className="transition hover:text-emerald-700">
                Мои питомцы
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <p className="text-sm font-semibold text-slate-900">Учётные записи для проверки</p>
          <ul className="mt-2 space-y-1.5 text-sm leading-6 text-slate-500">
            <li>
              Администратор: <span className="font-medium text-slate-700">admin@vetgid.ru / Admin_2026</span>
            </li>
            <li>
              Пользователь: <span className="font-medium text-slate-700">user@vetgid.ru / User_2026</span>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
