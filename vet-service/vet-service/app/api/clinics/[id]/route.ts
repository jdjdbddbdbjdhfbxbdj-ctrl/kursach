// Карточка клиники: чтение (публичное), изменение и удаление (администратор)
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: NextRequest, ctx: Ctx) {
  const id = Number((await ctx.params).id);
  if (!Number.isInteger(id)) {
    return NextResponse.json({ error: 'Некорректный идентификатор' }, { status: 400 });
  }
  const clinic = await prisma.clinic.findUnique({ where: { id } });
  if (!clinic) return NextResponse.json({ error: 'Клиника не найдена' }, { status: 404 });
  return NextResponse.json({ clinic });
}

export async function PUT(req: NextRequest, ctx: Ctx) {
  const { error } = await requireAdmin();
  if (error) return NextResponse.json({ error: error.message }, { status: error.status });
  const id = Number((await ctx.params).id);
  if (!Number.isInteger(id)) {
    return NextResponse.json({ error: 'Некорректный идентификатор' }, { status: 400 });
  }
  const clinic = await prisma.clinic.findUnique({ where: { id } });
  if (!clinic) return NextResponse.json({ error: 'Клиника не найдена' }, { status: 404 });

  try {
    const body = await req.json();
    const name = String(body?.name ?? '').trim();
    const address = String(body?.address ?? '').trim();
    const city = String(body?.city ?? '').trim();
    const phone = String(body?.phone ?? '').trim();
    const website = String(body?.website ?? '').trim();
    const workingHours = String(body?.workingHours ?? '').trim();
    const description = String(body?.description ?? '').trim();

    if (!name || !address || !city || !phone) {
      return NextResponse.json(
        { error: 'Заполните название, адрес, город и телефон' },
        { status: 400 }
      );
    }

    const updated = await prisma.clinic.update({
      where: { id },
      data: {
        name,
        address,
        city,
        phone,
        website: website || null,
        workingHours: workingHours || null,
        description: description || null,
      },
    });
    return NextResponse.json({ clinic: updated });
  } catch {
    return NextResponse.json({ error: 'Не удалось сохранить изменения' }, { status: 500 });
  }
}

export async function DELETE(_req: NextRequest, ctx: Ctx) {
  const { error } = await requireAdmin();
  if (error) return NextResponse.json({ error: error.message }, { status: error.status });
  const id = Number((await ctx.params).id);
  if (!Number.isInteger(id)) {
    return NextResponse.json({ error: 'Некорректный идентификатор' }, { status: 400 });
  }
  const clinic = await prisma.clinic.findUnique({ where: { id } });
  if (!clinic) return NextResponse.json({ error: 'Клиника не найдена' }, { status: 404 });

  await prisma.clinic.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
