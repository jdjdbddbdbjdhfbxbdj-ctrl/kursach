'use client';

// Таблица питомцев и форма добавления/изменения
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { toDateInput, formatDate } from '@/lib/format';

type PetRow = {
  id: number;
  name: string;
  species: string;
  breed: string | null;
  birthDate: string | null;
};

type FormState = { name: string; species: string; breed: string; birthDate: string };

const emptyForm: FormState = { name: '', species: 'Кошка', breed: '', birthDate: '' };

export default function PetsClient({ initialPets }: { initialPets: PetRow[] }) {
  const router = useRouter();
  const [pets, setPets] = useState<PetRow[]>(initialPets);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  function startEdit(pet: PetRow) {
    setEditingId(pet.id);
    setForm({
      name: pet.name,
      species: pet.species,
      breed: pet.breed ?? '',
      birthDate: toDateInput(pet.birthDate),
    });
    setError(null);
    setNotice(null);
    window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(emptyForm);
    setError(null);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setBusy(true);
    try {
      const url = editingId ? `/api/pets/${editingId}` : '/api/pets';
      const res = await fetch(url, {
        method: editingId ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? 'Не удалось сохранить запись');
        return;
      }
      const listRes = await fetch('/api/pets');
      const listData = await listRes.json();
      setPets(listData.pets ?? []);
      setNotice(editingId ? 'Запись о питомце обновлена' : 'Питомец добавлен в ваш список');
      cancelEdit();
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  async function remove(pet: PetRow) {
    if (!confirm(`Удалить запись о питомце «${pet.name}»?`)) return;
    setError(null);
    setNotice(null);
    const res = await fetch(`/api/pets/${pet.id}`, { method: 'DELETE' });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error ?? 'Не удалось удалить запись');
      return;
    }
    setPets((prev) => prev.filter((p) => p.id !== pet.id));
    setNotice('Запись удалена');
    router.refresh();
  }

  return (
    <>
      <div className="card mt-6 overflow-x-auto">
        {pets.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-500">
            В вашем списке пока нет питомцев. Добавьте первого питомца с помощью формы ниже.
          </p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-left text-xs uppercase tracking-wide text-slate-400">
                <th className="py-2.5 pr-4">Имя</th>
                <th className="py-2.5 pr-4">Вид</th>
                <th className="py-2.5 pr-4">Порода</th>
                <th className="py-2.5 pr-4">Дата рождения</th>
                <th className="py-2.5 text-right">Действия</th>
              </tr>
            </thead>
            <tbody>
              {pets.map((pet) => (
                <tr key={pet.id} className="border-b border-slate-100 last:border-0">
                  <td className="py-3 pr-4 font-medium text-slate-900">{pet.name}</td>
                  <td className="py-3 pr-4 text-slate-600">{pet.species}</td>
                  <td className="py-3 pr-4 text-slate-600">{pet.breed || '—'}</td>
                  <td className="py-3 pr-4 text-slate-600">{formatDate(pet.birthDate)}</td>
                  <td className="py-3">
                    <div className="flex justify-end gap-2">
                      <button type="button" className="btn-ghost" onClick={() => startEdit(pet)}>
                        Изменить
                      </button>
                      <button type="button" className="btn-danger" onClick={() => remove(pet)}>
                        Удалить
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div className="card mt-6" id="pet-form">
        <h2 className="text-lg font-semibold text-slate-900">
          {editingId ? `Изменение записи № ${editingId}` : 'Добавить питомца'}
        </h2>

        <form onSubmit={submit} className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="pet-name" className="label">
              Имя питомца *
            </label>
            <input
              id="pet-name"
              type="text"
              className="input"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Барсик"
              required
            />
          </div>
          <div>
            <label htmlFor="pet-species" className="label">
              Вид животного *
            </label>
            <select
              id="pet-species"
              className="input"
              value={form.species}
              onChange={(e) => setForm({ ...form, species: e.target.value })}
              required
            >
              <option value="Кошка">Кошка</option>
              <option value="Собака">Собака</option>
              <option value="Птица">Птица</option>
              <option value="Грызун">Грызун</option>
              <option value="Рептилия">Рептилия</option>
              <option value="Другое">Другое</option>
            </select>
          </div>
          <div>
            <label htmlFor="pet-breed" className="label">
              Порода
            </label>
            <input
              id="pet-breed"
              type="text"
              className="input"
              value={form.breed}
              onChange={(e) => setForm({ ...form, breed: e.target.value })}
              placeholder="Мейн-кун"
            />
          </div>
          <div>
            <label htmlFor="pet-birth" className="label">
              Дата рождения
            </label>
            <input
              id="pet-birth"
              type="date"
              className="input"
              value={form.birthDate}
              onChange={(e) => setForm({ ...form, birthDate: e.target.value })}
            />
          </div>

          <div className="sm:col-span-2">
            {error && (
              <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                {error}
              </p>
            )}
            {notice && (
              <p className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
                {notice}
              </p>
            )}
          </div>

          <div className="flex gap-2 sm:col-span-2">
            <button type="submit" className="btn-primary" disabled={busy}>
              {busy ? 'Сохраняем...' : editingId ? 'Сохранить изменения' : 'Добавить питомца'}
            </button>
            {editingId && (
              <button type="button" className="btn-ghost" onClick={cancelEdit}>
                Отменить
              </button>
            )}
          </div>
        </form>
      </div>
    </>
  );
}
