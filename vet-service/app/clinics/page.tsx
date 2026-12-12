// Каталог клиник: поиск по городу и названию
import { prisma } from '@/lib/db';
import { SearchIcon } from '@/components/Icons';
import ClinicCard from '@/components/ClinicCard';

export const metadata = { title: 'Каталог клиник — ВетГид' };

export default async function ClinicsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const query = (q ?? '').trim();

  const clinics = await prisma.clinic.findMany({
    where: query
      ? { OR: [{ city: { contains: query } }, { name: { contains: query } }] }
      : undefined,
    orderBy: [{ city: 'asc' }, { name: 'asc' }],
  });

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-2xl font-bold text-slate-900">Каталог клиник</h1>
      <p className="mt-1 text-sm text-slate-500">
        Поиск по городу или названию клиники. Например: «Омск», «Новосибирск» или «Айболит».
      </p>

      <form action="/clinics" className="mt-6 flex max-w-xl gap-2">
        <div className="relative flex-1">
          <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            name="q"
            defaultValue={query}
            placeholder="Город или название клиники"
            className="input pl-9"
          />
        </div>
        <button type="submit" className="btn-primary shrink-0">
          Найти
        </button>
        {query && (
          <a href="/clinics" className="btn-ghost shrink-0">
            Сбросить
          </a>
        )}
      </form>

      <p className="mt-6 text-sm text-slate-500">
        {query
          ? `Результаты поиска: «${query}» — найдено клиник: ${clinics.length}`
          : `Все клиники справочника — всего: ${clinics.length}`}
      </p>

      {clinics.length === 0 ? (
        <div className="card mt-4 text-center">
          <p className="text-base font-medium text-slate-800">
            По вашему запросу клиники не найдены
          </p>
          <p className="mt-2 text-sm text-slate-500">
            Попробуйте изменить запрос — укажите другой город или часть названия клиники.
          </p>
          <a href="/clinics" className="btn-primary mt-4 inline-flex">
            Показать все клиники
          </a>
        </div>
      ) : (
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {clinics.map((clinic) => (
            <ClinicCard key={clinic.id} clinic={clinic} />
          ))}
        </div>
      )}
    </div>
  );
}
