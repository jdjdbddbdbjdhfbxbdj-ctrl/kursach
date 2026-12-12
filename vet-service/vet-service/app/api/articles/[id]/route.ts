// Статья: чтение, изменение и удаление (изменения — только администратор)
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: NextRequest, ctx: Ctx) {
  const id = Number((await ctx.params).id);
  if (!Number.isInteger(id)) {
    return NextResponse.json({ error: 'Некорректный идентификатор' }, { status: 400 });
  }
  const article = await prisma.article.findUnique({
    where: { id },
    include: { category: true },
  });
  if (!article) return NextResponse.json({ error: 'Статья не найдена' }, { status: 404 });
  return NextResponse.json({ article });
}

export async function PUT(req: NextRequest, ctx: Ctx) {
  const { error } = await requireAdmin();
  if (error) return NextResponse.json({ error: error.message }, { status: error.status });
  const id = Number((await ctx.params).id);
  if (!Number.isInteger(id)) {
    return NextResponse.json({ error: 'Некорректный идентификатор' }, { status: 400 });
  }
  const article = await prisma.article.findUnique({ where: { id } });
  if (!article) return NextResponse.json({ error: 'Статья не найдена' }, { status: 404 });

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

    let publishedAt = article.publishedAt;
    if (publishedAtRaw) {
      const d = new Date(publishedAtRaw);
      if (!isNaN(d.getTime())) publishedAt = d;
    } else if (isPublished && !publishedAt) {
      publishedAt = new Date();
    }

    const updated = await prisma.article.update({
      where: { id },
      data: {
        categoryId,
        title,
        summary: summary || null,
        body: content,
        isPublished,
        publishedAt,
      },
      include: { category: true },
    });
    return NextResponse.json({ article: updated });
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
  const article = await prisma.article.findUnique({ where: { id } });
  if (!article) return NextResponse.json({ error: 'Статья не найдена' }, { status: 404 });

  await prisma.article.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
