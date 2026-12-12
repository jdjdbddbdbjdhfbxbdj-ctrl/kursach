// Личный кабинет «Мои питомцы»: доступ только авторизованному пользователю
import { redirect } from 'next/navigation';
import { getSessionUser } from '@/lib/auth';
import { prisma } from '@/lib/db';
import PetsClient from './PetsClient';

export const metadata = { title: 'Мои питомцы — ВетГид' };

export default async function PetsPage() {
  const user = await getSessionUser();
  if (!user) redirect('/login');

  const pets = await prisma.pet.findMany({
    where: { userId: user.id },
    orderBy: { id: 'asc' },
  });

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="text-2xl font-bold text-slate-900">Мои питомцы</h1>
      <p className="mt-1 text-sm text-slate-500">
        Записи видны только вам. Здесь можно добавить питомца, изменить сведения
        или удалить запись.
      </p>
      <PetsClient initialPets={pets.map((p) => ({ ...p, birthDate: p.birthDate?.toISOString() ?? null }))} />
    </div>
  );
}
