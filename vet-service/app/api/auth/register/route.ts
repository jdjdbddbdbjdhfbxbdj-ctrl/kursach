// Регистрация пользователя: создаёт учётную запись и открывает сессию
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { hashPassword, setSessionCookie, publicUser } from '@/lib/auth';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const fullName = String(body?.fullName ?? '').trim();
    const email = String(body?.email ?? '').trim().toLowerCase();
    const password = String(body?.password ?? '');

    if (fullName.length < 3) {
      return NextResponse.json(
        { error: 'Укажите фамилию, имя и отчество (не менее 3 символов)' },
        { status: 400 }
      );
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: 'Укажите корректный адрес почты' }, { status: 400 });
    }
    if (password.length < 6) {
      return NextResponse.json(
        { error: 'Пароль должен содержать не менее 6 символов' },
        { status: 400 }
      );
    }

    const exists = await prisma.user.findUnique({ where: { email } });
    if (exists) {
      return NextResponse.json(
        { error: 'Этот адрес почты уже используется' },
        { status: 409 }
      );
    }

    const user = await prisma.user.create({
      data: { fullName, email, passwordHash: hashPassword(password), role: 'user' },
    });

    await setSessionCookie(user.id, user.role);
    return NextResponse.json({ user: publicUser(user) }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Не удалось создать учётную запись' }, { status: 500 });
  }
}
