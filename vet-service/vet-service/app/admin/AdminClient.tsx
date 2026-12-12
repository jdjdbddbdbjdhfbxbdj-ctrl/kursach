'use client';

// Панель управления: вкладки «Клиники» и «Статьи» с таблицами и формами редактирования
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { toDateInput } from '@/lib/format';
import { MapPinIcon, PhoneIcon } from '@/components/Icons';

type ClinicRow = {
  id: number;
  name: string;
  address: string;
  city: string;
  phone: string;
  website: string | null;
  workingHours: string | null;
  description: string | null;
};

type ArticleRow = {
  id: number;
  categoryId: number;
  category: { name: string };
  title: string;
  summary: string | null;
  body: string;
  publishedAt: string | null;
  isPublished: boolean;
};

type CategoryRow = { id: number; name: string };

type ClinicForm = {
  name: string;
  city: string;
  address: string;
  phone: string;
  website: string;
  workingHours: string;
  description: string;
};

type ArticleForm = {
  categoryId: number | '';
  title: string;
  summary: string;
  body: string;
  isPublished: boolean;
  publishedAt: string;
};

const emptyClinic: ClinicForm = {
  name: '',
  city: '',
  address: '',
  phone: '',
  website: '',
  workingHours: '',
  description: '',
};

const emptyArticle: ArticleForm = {
  categoryId: '',
  title: '',
  summary: '',
  body: '',
  isPublished: false,
  publishedAt: '',
};

export default function AdminClient({
  initialClinics,
  initialArticles,
  categories,
}: {
  initialClinics: ClinicRow[];
  initialArticles: ArticleRow[];
  categories: CategoryRow[];
}) {
  const router = useRouter();
  const [tab, setTab] = useState<'clinics' | 'articles'>('clinics');

  const [clinics, setClinics] = useState(initialClinics);
  const [articles, setArticles] = useState(initialArticles);

  const [clinicForm, setClinicForm] = useState<ClinicForm>(emptyClinic);
  const [editingClinicId, setEditingClinicId] = useState<number | null>(null);
  const [clinicError, setClinicError] = useState<string | null>(null);
  const [clinicNotice, setClinicNotice] = useState<string | null>(null);

  const [articleForm, setArticleForm] = useState<ArticleForm>(emptyArticle);
  const [editingArticleId, setEditingArticleId] = useState<number | null>(null);
  const [articleError, setArticleError] = useState<string | null>(null);
  const [articleNotice, setArticleNotice] = useState<string | null>(null);

  const [busy, setBusy] = useState(false);

  // --- Клиники ---
  function startClinicEdit(c: ClinicRow) {
    setEditingClinicId(c.id);
    setClinicForm({
      name: c.name,
      city: c.city,
      address: c.address,
      phone: c.phone,
      website: c.website ?? '',
      workingHours: c.workingHours ?? '',
      description: c.description ?? '',
    });
    setClinicError(null);
    setClinicNotice(null);
    window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
  }

  function cancelClinicEdit() {
    setEditingClinicId(null);
    setClinicForm(emptyClinic);
    setClinicError(null);
  }

  async function submitClinic(e: React.FormEvent) {
    e.preventDefault();
    setClinicError(null);
    setClinicNotice(null);
    setBusy(true);
    try {
      const res = await fetch(
        editingClinicId ? `/api/clinics/${editingClinicId}` : '/api/clinics',
        {
          method: editingClinicId ? 'PUT' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(clinicForm),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        setClinicError(data.error ?? 'Не удалось сохранить клинику');
        return;
      }
      const listRes = await fetch('/api/clinics');
      const listData = await listRes.json();
      setClinics(listData.clinics ?? []);
      setClinicNotice(
        editingClinicId
          ? `Карточка клиники «${clinicForm.name}» обновлена`
          : `Клиника «${clinicForm.name}» добавлена в справочник`
      );
      cancelClinicEdit();
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  async function removeClinic(c: ClinicRow) {
    if (!confirm(`Удалить клинику «${c.name}» из справочника?`)) return;
    const res = await fetch(`/api/clinics/${c.id}`, { method: 'DELETE' });
    const data = await res.json();
    if (!res.ok) {
      setClinicError(data.error ?? 'Не удалось удалить клинику');
      return;
    }
    setClinics((prev) => prev.filter((x) => x.id !== c.id));
    setClinicNotice('Клиника удалена из справочника');
    router.refresh();
  }

  // --- Статьи ---
  function startArticleEdit(a: ArticleRow) {
    setEditingArticleId(a.id);
    setArticleForm({
      categoryId: a.categoryId,
      title: a.title,
      summary: a.summary ?? '',
      body: a.body,
      isPublished: a.isPublished,
      publishedAt: toDateInput(a.publishedAt),
    });
    setArticleError(null);
    setArticleNotice(null);
    window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
  }

  function cancelArticleEdit() {
    setEditingArticleId(null);
    setArticleForm(emptyArticle);
    setArticleError(null);
  }

  async function submitArticle(e: React.FormEvent) {
    e.preventDefault();
    setArticleError(null);
    setArticleNotice(null);
    setBusy(true);
    try {
      const res = await fetch(
        editingArticleId ? `/api/articles/${editingArticleId}` : '/api/articles',
        {
          method: editingArticleId ? 'PUT' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(articleForm),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        setArticleError(data.error ?? 'Не удалось сохранить статью');
        return;
      }
      const listRes = await fetch('/api/articles');
      const listData = await listRes.json();
      setArticles(
        (listData.articles ?? []).map((a: ArticleRow) => ({
          ...a,
          publishedAt: a.publishedAt,
        }))
      );
      setArticleNotice(
        editingArticleId
          ? 'Статья обновлена'
          : articleForm.isPublished
            ? 'Статья создана и опубликована'
            : 'Статья сохранена как черновик'
      );
      cancelArticleEdit();
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  async function removeArticle(a: ArticleRow) {
    if (!confirm(`Удалить статью «${a.title}»?`)) return;
    const res = await fetch(`/api/articles/${a.id}`, { method: 'DELETE' });
    const data = await res.json();
    if (!res.ok) {
      setArticleError(data.error ?? 'Не удалось удалить статью');
      return;
    }
    setArticles((prev) => prev.filter((x) => x.id !== a.id));
    setArticleNotice('Статья удалена');
    router.refresh();
  }

  return (
    <>
      <div className="mt-6 flex gap-2">
        <button
          type="button"
          onClick={() => setTab('clinics')}
          className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
            tab === 'clinics'
              ? 'bg-emerald-600 text-white'
              : 'border border-slate-200 bg-white text-slate-600 hover:border-emerald-300'
          }`}
        >
          Клиники ({clinics.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('articles')}
          className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
            tab === 'articles'
              ? 'bg-emerald-600 text-white'
              : 'border border-slate-200 bg-white text-slate-600 hover:border-emerald-300'
          }`}
        >
          Статьи ({articles.length})
        </button>
      </div>

      {tab === 'clinics' && (
        <>
          <div className="card mt-4 overflow-x-auto">
            <table className="w-full min-w-[720px] text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-left text-xs uppercase tracking-wide text-slate-400">
                  <th className="py-2.5 pr-4">Название</th>
                  <th className="py-2.5 pr-4">Город</th>
                  <th className="py-2.5 pr-4">Адрес</th>
                  <th className="py-2.5 pr-4">Телефон</th>
                  <th className="py-2.5 text-right">Действия</th>
                </tr>
              </thead>
              <tbody>
                {clinics.map((c) => (
                  <tr key={c.id} className="border-b border-slate-100 last:border-0">
                    <td className="py-3 pr-4 font-medium text-slate-900">{c.name}</td>
                    <td className="py-3 pr-4 text-slate-600">{c.city}</td>
                    <td className="py-3 pr-4 text-slate-600">{c.address}</td>
                    <td className="py-3 pr-4 text-slate-600">{c.phone}</td>
                    <td className="py-3">
                      <div className="flex justify-end gap-2">
                        <button type="button" className="btn-ghost" onClick={() => startClinicEdit(c)}>
                          Изменить
                        </button>
                        <button type="button" className="btn-danger" onClick={() => removeClinic(c)}>
                          Удалить
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="card mt-6">
            <h2 className="text-lg font-semibold text-slate-900">
              {editingClinicId ? `Изменение карточки клиники № ${editingClinicId}` : 'Добавить клинику'}
            </h2>
            <form onSubmit={submitClinic} className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label" htmlFor="c-name">Название *</label>
                <input id="c-name" className="input" value={clinicForm.name}
                  onChange={(e) => setClinicForm({ ...clinicForm, name: e.target.value })} required />
              </div>
              <div>
                <label className="label" htmlFor="c-city">Город *</label>
                <input id="c-city" className="input" value={clinicForm.city}
                  onChange={(e) => setClinicForm({ ...clinicForm, city: e.target.value })} required />
              </div>
              <div>
                <label className="label" htmlFor="c-address">Адрес *</label>
                <input id="c-address" className="input" value={clinicForm.address}
                  onChange={(e) => setClinicForm({ ...clinicForm, address: e.target.value })} required />
              </div>
              <div>
                <label className="label" htmlFor="c-phone">Телефон *</label>
                <input id="c-phone" className="input" value={clinicForm.phone}
                  onChange={(e) => setClinicForm({ ...clinicForm, phone: e.target.value })} required />
              </div>
              <div>
                <label className="label" htmlFor="c-site">Сайт</label>
                <input id="c-site" className="input" value={clinicForm.website}
                  onChange={(e) => setClinicForm({ ...clinicForm, website: e.target.value })}
                  placeholder="example.ru" />
              </div>
              <div>
                <label className="label" htmlFor="c-hours">Режим работы</label>
                <input id="c-hours" className="input" value={clinicForm.workingHours}
                  onChange={(e) => setClinicForm({ ...clinicForm, workingHours: e.target.value })}
                  placeholder="Пн–Пт 9:00–20:00" />
              </div>
              <div className="sm:col-span-2">
                <label className="label" htmlFor="c-desc">Описание услуг</label>
                <textarea id="c-desc" className="input min-h-20" value={clinicForm.description}
                  onChange={(e) => setClinicForm({ ...clinicForm, description: e.target.value })} />
              </div>
              <div className="sm:col-span-2">
                {clinicError && (
                  <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                    {clinicError}
                  </p>
                )}
                {clinicNotice && (
                  <p className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
                    {clinicNotice}
                  </p>
                )}
              </div>
              <div className="flex gap-2 sm:col-span-2">
                <button type="submit" className="btn-primary" disabled={busy}>
                  {editingClinicId ? 'Сохранить изменения' : 'Добавить клинику'}
                </button>
                {editingClinicId && (
                  <button type="button" className="btn-ghost" onClick={cancelClinicEdit}>
                    Отменить
                  </button>
                )}
              </div>
            </form>
          </div>
        </>
      )}

      {tab === 'articles' && (
        <>
          <div className="card mt-4 overflow-x-auto">
            <table className="w-full min-w-[720px] text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-left text-xs uppercase tracking-wide text-slate-400">
                  <th className="py-2.5 pr-4">Заголовок</th>
                  <th className="py-2.5 pr-4">Категория</th>
                  <th className="py-2.5 pr-4">Статус</th>
                  <th className="py-2.5 pr-4">Дата</th>
                  <th className="py-2.5 text-right">Действия</th>
                </tr>
              </thead>
              <tbody>
                {articles.map((a) => (
                  <tr key={a.id} className="border-b border-slate-100 last:border-0">
                    <td className="py-3 pr-4 font-medium text-slate-900">{a.title}</td>
                    <td className="py-3 pr-4 text-slate-600">{a.category.name}</td>
                    <td className="py-3 pr-4">
                      {a.isPublished ? (
                        <span className="badge">Опубликована</span>
                      ) : (
                        <span className="badge-gray">Черновик</span>
                      )}
                    </td>
                    <td className="py-3 pr-4 text-slate-600">{toDateInput(a.publishedAt) || '—'}</td>
                    <td className="py-3">
                      <div className="flex justify-end gap-2">
                        <a href={`/articles/${a.id}`} className="btn-ghost" target="_blank">
                          Открыть
                        </a>
                        <button type="button" className="btn-ghost" onClick={() => startArticleEdit(a)}>
                          Изменить
                        </button>
                        <button type="button" className="btn-danger" onClick={() => removeArticle(a)}>
                          Удалить
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="card mt-6">
            <h2 className="text-lg font-semibold text-slate-900">
              {editingArticleId ? `Изменение статьи № ${editingArticleId}` : 'Создать статью'}
            </h2>
            <form onSubmit={submitArticle} className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label" htmlFor="a-cat">Категория *</label>
                <select id="a-cat" className="input" value={articleForm.categoryId}
                  onChange={(e) => setArticleForm({ ...articleForm, categoryId: Number(e.target.value) })}
                  required>
                  <option value="">Выберите категорию</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label" htmlFor="a-date">Дата публикации</label>
                <input id="a-date" type="date" className="input" value={articleForm.publishedAt}
                  onChange={(e) => setArticleForm({ ...articleForm, publishedAt: e.target.value })} />
              </div>
              <div className="sm:col-span-2">
                <label className="label" htmlFor="a-title">Заголовок *</label>
                <input id="a-title" className="input" value={articleForm.title}
                  onChange={(e) => setArticleForm({ ...articleForm, title: e.target.value })} required />
              </div>
              <div className="sm:col-span-2">
                <label className="label" htmlFor="a-summary">Краткое описание</label>
                <input id="a-summary" className="input" value={articleForm.summary}
                  onChange={(e) => setArticleForm({ ...articleForm, summary: e.target.value })} />
              </div>
              <div className="sm:col-span-2">
                <label className="label" htmlFor="a-body">Текст статьи * (абзацы разделяются пустой строкой)</label>
                <textarea id="a-body" className="input min-h-40" value={articleForm.body}
                  onChange={(e) => setArticleForm({ ...articleForm, body: e.target.value })} required />
              </div>
              <div className="sm:col-span-2 flex items-center gap-2">
                <input id="a-published" type="checkbox" className="h-4 w-4 rounded border-slate-300 accent-emerald-600"
                  checked={articleForm.isPublished}
                  onChange={(e) => setArticleForm({ ...articleForm, isPublished: e.target.checked })} />
                <label htmlFor="a-published" className="text-sm text-slate-700">
                  Опубликовать статью (черновики видны только администратору)
                </label>
              </div>
              <div className="sm:col-span-2">
                {articleError && (
                  <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                    {articleError}
                  </p>
                )}
                {articleNotice && (
                  <p className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
                    {articleNotice}
                  </p>
                )}
              </div>
              <div className="flex gap-2 sm:col-span-2">
                <button type="submit" className="btn-primary" disabled={busy}>
                  {editingArticleId ? 'Сохранить изменения' : 'Создать статью'}
                </button>
                {editingArticleId && (
                  <button type="button" className="btn-ghost" onClick={cancelArticleEdit}>
                    Отменить
                  </button>
                )}
              </div>
            </form>
          </div>
        </>
      )}
    </>
  );
}
