// Страница статьи: текст материала (черновики видит только администратор)
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';
import { formatDate } from '@/lib/format';

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const articleId = Number(id);
  if (!Number.isInteger(articleId)) notFound();

  const article = await prisma.article.findUnique({
    where: { id: articleId },
    include: { category: true },
  });
  if (!article) notFound();

  const user = await getSessionUser();
  const isAdmin = user?.role === 'admin';
  if (!article.isPublished && !isAdmin) notFound();

  const paragraphs = article.body.split('\n\n').filter(Boolean);

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <Link href="/articles" className="text-sm font-medium text-emerald-700 hover:underline">
        ← Все статьи
      </Link>

      <article className="card mt-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="badge">{article.category.name}</span>
          {!article.isPublished && <span className="badge-gray">Черновик — не опубликован</span>}
        </div>
        <h1 className="mt-3 text-2xl font-bold leading-snug text-slate-900">{article.title}</h1>
        <p className="mt-2 text-sm text-slate-400">Дата публикации: {formatDate(article.publishedAt)}</p>

        <div className="mt-6 space-y-4">
          {paragraphs.map((p, i) => (
            <p key={i} className="leading-8 text-slate-700">
              {p}
            </p>
          ))}
        </div>
      </article>
    </div>
  );
}
