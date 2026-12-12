// Карточка статьи в списках
import Link from 'next/link';
import { DocIcon } from './Icons';

type ArticleCardData = {
  id: number;
  title: string;
  summary: string | null;
  isPublished: boolean;
  publishedAt: Date | null;
  category: { name: string };
};

export default function ArticleCard({
  article,
  formatDate,
}: {
  article: ArticleCardData;
  formatDate: (v: Date | string | null | undefined) => string;
}) {
  return (
    <Link
      href={`/articles/${article.id}`}
      className="card block transition hover:border-emerald-300 hover:shadow-md"
    >
      <div className="flex items-center gap-2">
        <span className="badge">{article.category.name}</span>
        {!article.isPublished && <span className="badge-gray">Черновик</span>}
      </div>
      <h3 className="mt-2 text-base font-semibold text-slate-900">{article.title}</h3>
      {article.summary && (
        <p className="mt-1.5 line-clamp-3 text-sm leading-6 text-slate-600">{article.summary}</p>
      )}
      <p className="mt-3 flex items-center gap-1.5 text-xs text-slate-400">
        <DocIcon className="h-3.5 w-3.5" />
        {formatDate(article.publishedAt)}
      </p>
    </Link>
  );
}
