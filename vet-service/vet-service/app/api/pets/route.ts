// Питомцы текущего пользователя: список и добавление
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { requireUser } from '@/lib/auth';

// Список питомцев — только свои записи
export async function GET() {
  const { user, error } = await requireUser();
  if (error) return NextResponse.json({ error: error.message }, { status: error.status });
  const pets = await prisma.pet.findMany({
    where: { userId: user.id },
    orderBy: { id: 'asc' },
  });
  return NextResponse.json({ pets });
}

// Добавление питомца владельцу
export async function POST(req: NextRequest) {
  const { user, error } = await requireUser();
  if (error) return NextResponse.json({ error: error.message }, { status: error.status });
  try {
    const body = await req.json();
    const name = String(body?.name ?? '').trim();
    const species = String(body?.species ?? '').trim();
    const breed = String(body?.breed ?? '').trim();
    const birthDateRaw = String(body?.birthDate ?? '').trim();

    if (!name) return NextResponse.json({ error: 'Укажите имя питомца' }, { status: 400 });
    if (!species) return NextResponse.json({ error: 'Укажите вид животного' }, { status: 400 });

    const birthDate = birthDateRaw ? new Date(birthDateRaw) : null;
    if (birthDate && isNaN(birthDate.getTime())) {
      return NextResponse.json({ error: 'Некорректная дата рождения' }, { status: 400 });
    }

    const pet = await prisma.pet.create({
      data: {
        userId: user.id,
        name,
        species,
        breed: breed || null,
        birthDate,
      },
    });
    return NextResponse.json({ pet }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Не удалось сохранить запись' }, { status: 500 });
  }
}
