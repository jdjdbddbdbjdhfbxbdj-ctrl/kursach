// Справочник клиник: поиск (публичный) и добавление (администратор)
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';

// Поиск клиник по городу и названию
export async function GET(req: NextRequest) {
  const q = (req.nextUrl.searchParams.get('q') ?? '').trim();
  const clinics = await prisma.clinic.findMany({
    where: q
      ? {
          OR: [{ city: { contains: q } }, { name: { contains: q } }],
        }
      : undefined,
    orderBy: [{ city: 'asc' }, { name: 'asc' }],
  });
  return NextResponse.json({ clinics, query: q });
}

// Добавление клиники — только администратор
export async function POST(req: NextRequest) {
  const { error } = await requireAdmin();
  if (error) return NextResponse.json({ error: error.message }, { status: error.status });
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

    const clinic = await prisma.clinic.create({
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
    return NextResponse.json({ clinic }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Не удалось сохранить клинику' }, { status: 500 });
  }
}
