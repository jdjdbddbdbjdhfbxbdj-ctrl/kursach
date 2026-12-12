// Вход в систему: проверка пароля и открытие сессии
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { verifyPassword, setSessionCookie, publicUser } from '@/lib/auth';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const email = String(body?.email ?? '').trim().toLowerCase();
    const password = String(body?.password ?? '');

    if (!email || !password) {
      return NextResponse.json({ error: 'Заполните адрес почты и пароль' }, { status: 400 });
    }

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || !verifyPassword(password, user.passwordHash)) {
      return NextResponse.json(
        { error: 'Неверный адрес почты или пароль' },
        { status: 401 }
      );
    }

    await setSessionCookie(user.id, user.role);
    return NextResponse.json({ user: publicUser(user) });
  } catch {
    return NextResponse.json({ error: 'Не удалось выполнить вход' }, { status: 500 });
  }
}
