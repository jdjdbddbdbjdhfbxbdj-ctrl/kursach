// Страница 404: материал или запись не найдены
import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-20 text-center">
      <div className="card">
        <p className="text-5xl font-bold text-emerald-600">404</p>
        <h1 className="mt-3 text-xl font-bold text-slate-900">Страница не найдена</h1>
        <p className="mt-2 text-sm text-slate-500">
          Возможно, материал ещё не опубликован или запись была удалена.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link href="/" className="btn-primary">
            На главную
          </Link>
          <Link href="/clinics" className="btn-ghost">
            Каталог клиник
          </Link>
        </div>
      </div>
    </div>
  );
}
