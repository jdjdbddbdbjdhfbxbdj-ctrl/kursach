// Изменение и удаление питомца: доступ только владельцу записи
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { requireUser } from '@/lib/auth';

type Ctx = { params: Promise<{ id: string }> };

// Проверка: запись существует и принадлежит текущему пользователю
async function getOwnPet(id: number, userId: number) {
  const pet = await prisma.pet.findUnique({ where: { id } });
  if (!pet) return { error: 'Запись не найдена', status: 404 } as const;
  if (pet.userId !== userId) return { error: 'Доступ запрещён', status: 403 } as const;
  return { pet, error: null, status: 0 } as const;
}

export async function PUT(req: NextRequest, ctx: Ctx) {
  const { user, error } = await requireUser();
  if (error) return NextResponse.json({ error: error.message }, { status: error.status });
  const id = Number((await ctx.params).id);
  if (!Number.isInteger(id)) {
    return NextResponse.json({ error: 'Некорректный идентификатор' }, { status: 400 });
  }
  const own = await getOwnPet(id, user.id);
  if (own.error) return NextResponse.json({ error: own.error }, { status: own.status });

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

    const pet = await prisma.pet.update({
      where: { id },
      data: { name, species, breed: breed || null, birthDate },
    });
    return NextResponse.json({ pet });
  } catch {
    return NextResponse.json({ error: 'Не удалось сохранить запись' }, { status: 500 });
  }
}

export async function DELETE(_req: NextRequest, ctx: Ctx) {
  const { user, error } = await requireUser();
  if (error) return NextResponse.json({ error: error.message }, { status: error.status });
  const id = Number((await ctx.params).id);
  if (!Number.isInteger(id)) {
    return NextResponse.json({ error: 'Некорректный идентификатор' }, { status: 400 });
  }
  const own = await getOwnPet(id, user.id);
  if (own.error) return NextResponse.json({ error: own.error }, { status: own.status });

  await prisma.pet.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
