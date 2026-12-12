// Главная страница: поиск клиник, популярные клиники и свежие статьи
import Link from 'next/link';
import { prisma } from '@/lib/db';
import { formatDate } from '@/lib/format';
import { SearchIcon, PawIcon, DocIcon } from '@/components/Icons';
import ClinicCard from '@/components/ClinicCard';
import ArticleCard from '@/components/ArticleCard';

export default async function HomePage() {
  let omskClinics, articles, clinicCount, articleCount, categoryCount;
  try {
    [omskClinics, articles, clinicCount, articleCount, categoryCount] = await Promise.all([
    prisma.clinic.findMany({
      where: { city: 'Омск' },
      orderBy: { id: 'asc' },
      take: 6,
    }),
    prisma.article.findMany({
      where: { isPublished: true },
      include: { category: true },
      orderBy: { publishedAt: 'desc' },
      take: 4,
    }),
    prisma.clinic.count(),
    prisma.article.count({ where: { isPublished: true } }),
    prisma.category.count(),
    ]);
  } catch (e) {
    return (
      <div style={{ padding: 40, whiteSpace: 'pre-wrap', fontFamily: 'monospace' }}>
        DB_ERROR: {String(e)}
      </div>
    );
  }

  return (
    <>
      <section className="border-b border-slate-200 bg-gradient-to-br from-emerald-600 via-emerald-600 to-teal-700">
        <div className="mx-auto max-w-6xl px-4 py-16 text-center text-white">
          <span className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15">
            <PawIcon className="h-8 w-8" />
          </span>
          <h1 className="text-balance text-3xl font-bold leading-tight sm:text-4xl">
            Ветеринарные клиники и уход за домашними животными
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-pretty text-emerald-50">
            Найдите клинику в своём городе и прочитайте практические материалы
            о питании, профилактике и здоровье питомцев.
          </p>

          <form action="/clinics" className="mx-auto mt-8 flex max-w-xl gap-2">
            <div className="relative flex-1">
              <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                name="q"
                placeholder="Город или название клиники, например: Омск"
                className="w-full rounded-lg border-0 py-2.5 pl-9 pr-3 text-sm text-slate-800 placeholder:text-slate-400 focus:ring-2 focus:ring-emerald-300 focus:outline-none"
              />
            </div>
            <button type="submit" className="btn-primary bg-slate-900 hover:bg-slate-800">
              Найти
            </button>
          </form>

          <div className="mx-auto mt-8 flex max-w-md justify-center gap-8 text-sm">
            <div>
              <p className="text-2xl font-bold">{clinicCount}</p>
              <p className="text-emerald-100">клиник в справочнике</p>
            </div>
            <div>
              <p className="text-2xl font-bold">{categoryCount}</p>
              <p className="text-emerald-100">категорий материалов</p>
            </div>
            <div>
              <p className="text-2xl font-bold">{articleCount}</p>
              <p className="text-emerald-100">статей по уходу</p>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Клиники Омска</h2>
            <p className="mt-1 text-sm text-slate-500">
              Ветеринарные клиники в справочнике приложения
            </p>
          </div>
          <Link href="/clinics?q=Омск" className="btn-ghost shrink-0">
            Все клиники
          </Link>
        </div>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {omskClinics.map((clinic) => (
            <ClinicCard key={clinic.id} clinic={clinic} />
          ))}
        </div>
      </section>

      <section className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-12">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold text-slate-900">Свежие статьи по уходу</h2>
              <p className="mt-1 text-sm text-slate-500">
                Питание, профилактика, гигиена и здоровье питомцев
              </p>
            </div>
            <Link href="/articles" className="btn-ghost shrink-0">
              Все статьи
            </Link>
          </div>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {articles.map((article) => (
              <ArticleCard key={article.id} article={article} formatDate={formatDate} />
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12">
        <div className="card flex flex-col items-start gap-4 bg-emerald-50 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-semibold text-slate-900">
              <DocIcon className="h-5 w-5 text-emerald-700" />
              Ведите список питомцев в личном кабинете
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Зарегистрируйтесь, чтобы сохранить сведения о питомцах: имя, вид, породу
              и дату рождения.
            </p>
          </div>
          <Link href="/register" className="btn-primary shrink-0">
            Создать учётную запись
          </Link>
        </div>
      </section>
    </>
  );
}
