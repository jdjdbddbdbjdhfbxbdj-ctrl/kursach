// Панель администратора: управление справочником клиник и статьями
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getSessionUser } from '@/lib/auth';
import { prisma } from '@/lib/db';
import AdminClient from './AdminClient';

export const metadata = { title: 'Панель администратора — ВетГид' };

export default async function AdminPage() {
  const user = await getSessionUser();
  if (!user) redirect('/login');

  if (user.role !== 'admin') {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <div className="card">
          <h1 className="text-xl font-bold text-slate-900">Доступ запрещён</h1>
          <p className="mt-2 text-sm text-slate-500">
            Панель администратора доступна только пользователям с ролью «Администратор».
          </p>
          <Link href="/" className="btn-primary mt-5 inline-flex">
            На главную
          </Link>
        </div>
      </div>
    );
  }

  const [clinics, articles, categories] = await Promise.all([
    prisma.clinic.findMany({ orderBy: { id: 'asc' } }),
    prisma.article.findMany({
      include: { category: true },
      orderBy: [{ publishedAt: 'desc' }, { id: 'desc' }],
    }),
    prisma.category.findMany({ orderBy: { id: 'asc' } }),
  ]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-2xl font-bold text-slate-900">Панель администратора</h1>
      <p className="mt-1 text-sm text-slate-500">
        Управление справочником клиник и материалами по уходу.
      </p>
      <AdminClient
        initialClinics={clinics}
        initialArticles={articles.map((a) => ({
          ...a,
          publishedAt: a.publishedAt?.toISOString() ?? null,
          createdAt: undefined,
        }))}
        categories={categories}
      />
    </div>
  );
}
