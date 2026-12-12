// Статьи: список с фильтром по категории (публично — только опубликованные) и создание (администратор)
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { requireAdmin, getSessionUser } from '@/lib/auth';

export async function GET(req: NextRequest) {
  const user = await getSessionUser();
  const isAdmin = user?.role === 'admin';
  const cat = req.nextUrl.searchParams.get('cat');

  const articles = await prisma.article.findMany({
    where: {
      ...(isAdmin ? {} : { isPublished: true }),
      ...(cat ? { category: { name: cat } } : {}),
    },
    include: { category: true },
    orderBy: [{ publishedAt: 'desc' }, { id: 'desc' }],
  });
  return NextResponse.json({ articles });
}

export async function POST(req: NextRequest) {
  const { error } = await requireAdmin();
  if (error) return NextResponse.json({ error: error.message }, { status: error.status });
  try {
    const body = await req.json();
    const categoryId = Number(body?.categoryId);
    const title = String(body?.title ?? '').trim();
    const summary = String(body?.summary ?? '').trim();
    const content = String(body?.body ?? '').trim();
    const isPublished = Boolean(body?.isPublished);
    const publishedAtRaw = String(body?.publishedAt ?? '').trim();

    if (!Number.isInteger(categoryId)) {
      return NextResponse.json({ error: 'Выберите категорию' }, { status: 400 });
    }
    const category = await prisma.category.findUnique({ where: { id: categoryId } });
    if (!category) return NextResponse.json({ error: 'Категория не найдена' }, { status: 400 });
    if (!title) return NextResponse.json({ error: 'Укажите заголовок' }, { status: 400 });
    if (!content) return NextResponse.json({ error: 'Введите текст статьи' }, { status: 400 });

    const publishedAt = publishedAtRaw
      ? new Date(publishedAtRaw)
      : isPublished
        ? new Date()
        : null;

    const article = await prisma.article.create({
      data: {
        categoryId,
        title,
        summary: summary || null,
        body: content,
        isPublished,
        publishedAt: publishedAt && !isNaN(publishedAt.getTime()) ? publishedAt : null,
      },
      include: { category: true },
    });
    return NextResponse.json({ article }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Не удалось сохранить статью' }, { status: 500 });
  }
}
