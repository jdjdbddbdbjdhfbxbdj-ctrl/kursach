// Раздел статей: список опубликованных материалов с фильтром по категории
import Link from 'next/link';
import { prisma } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';
import { formatDate } from '@/lib/format';
import ArticleCard from '@/components/ArticleCard';

export const metadata = { title: 'Статьи по уходу — ВетГид' };

export default async function ArticlesPage({
  searchParams,
}: {
  searchParams: Promise<{ cat?: string }>;
}) {
  const { cat } = await searchParams;
  const currentCat = (cat ?? '').trim();
  const user = await getSessionUser();
  const isAdmin = user?.role === 'admin';

  const [categories, articles] = await Promise.all([
    prisma.category.findMany({ orderBy: { id: 'asc' } }),
    prisma.article.findMany({
      where: {
        ...(isAdmin ? {} : { isPublished: true }),
        ...(currentCat ? { category: { name: currentCat } } : {}),
      },
      include: { category: true },
      orderBy: [{ publishedAt: 'desc' }, { id: 'desc' }],
    }),
  ]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-2xl font-bold text-slate-900">Статьи по уходу</h1>
      <p className="mt-1 text-sm text-slate-500">
        Практические материалы о питании, профилактике, гигиене и поведении питомцев.
      </p>

      <div className="mt-6 flex flex-wrap gap-2">
        <Link
          href="/articles"
          className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition ${
            currentCat === ''
              ? 'bg-emerald-600 text-white'
              : 'border border-slate-200 bg-white text-slate-600 hover:border-emerald-300'
          }`}
        >
          Все темы
        </Link>
        {categories.map((category) => (
          <Link
            key={category.id}
            href={`/articles?cat=${encodeURIComponent(category.name)}`}
            className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition ${
              currentCat === category.name
                ? 'bg-emerald-600 text-white'
                : 'border border-slate-200 bg-white text-slate-600 hover:border-emerald-300'
            }`}
          >
            {category.name}
          </Link>
        ))}
      </div>

      {articles.length === 0 ? (
        <div className="card mt-6 text-center">
          <p className="text-base font-medium text-slate-800">Статьи не найдены</p>
          <p className="mt-2 text-sm text-slate-500">
            В этой категории пока нет опубликованных материалов.
          </p>
        </div>
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {articles.map((article) => (
            <ArticleCard key={article.id} article={article} formatDate={formatDate} />
          ))}
        </div>
      )}
    </div>
  );
}
