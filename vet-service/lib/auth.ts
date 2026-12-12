// Аутентификация: хеширование паролей (scrypt) и сессия в подписанной cookie (HMAC-SHA256)
import crypto from 'crypto';
import { cookies } from 'next/headers';
import { prisma } from './db';

export const COOKIE_NAME = 'vet_session';
const MAX_AGE_SEC = 60 * 60 * 24 * 7; // 7 дней

type SessionData = { uid: number; role: string; exp: number };

function secret(): string {
  return process.env.SESSION_SECRET || 'vetgid-dev-secret';
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `scrypt$${salt}$${hash}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const parts = stored.split('$');
  if (parts.length !== 3 || parts[0] !== 'scrypt') return false;
  const [, salt, hash] = parts;
  const test = crypto.scryptSync(password, salt, 64).toString('hex');
  const a = Buffer.from(hash, 'hex');
  const b = Buffer.from(test, 'hex');
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

function sign(payload: string): string {
  return crypto.createHmac('sha256', secret()).update(payload).digest('base64url');
}

export function serializeSession(data: SessionData): string {
  const payload = Buffer.from(JSON.stringify(data)).toString('base64url');
  return `${payload}.${sign(payload)}`;
}

export function parseSession(token: string | undefined): SessionData | null {
  if (!token) return null;
  const idx = token.lastIndexOf('.');
  if (idx <= 0) return null;
  const payload = token.slice(0, idx);
  const sig = token.slice(idx + 1);
  const expected = sign(payload);
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as SessionData;
    if (!data || typeof data.uid !== 'number' || data.exp < Date.now()) return null;
    return data;
  } catch {
    return null;
  }
}

export async function setSessionCookie(uid: number, role: string): Promise<void> {
  const token = serializeSession({
    uid,
    role,
    exp: Date.now() + MAX_AGE_SEC * 1000,
  });
  const store = await cookies();
  store.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: MAX_AGE_SEC,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const store = await cookies();
  store.delete(COOKIE_NAME);
}

// Текущий пользователь (для серверных компонентов и обработчиков API)
export async function getSessionUser() {
  const store = await cookies();
  const data = parseSession(store.get(COOKIE_NAME)?.value);
  if (!data) return null;
  try {
    const user = await prisma.user.findUnique({ where: { id: data.uid } });
    return user;
  } catch {
    // Ошибка базы данных не должна ломать отрисовку публичных страниц
    return null;
  }
}

// Защита API: требуется авторизация
export async function requireUser() {
  const user = await getSessionUser();
  if (!user) {
    return { user: null, error: { status: 401, message: 'Требуется авторизация' } } as const;
  }
  return { user, error: null } as const;
}

// Защита API: требуется роль администратора
export async function requireAdmin() {
  const user = await getSessionUser();
  if (!user) {
    return { user: null, error: { status: 401, message: 'Требуется авторизация' } } as const;
  }
  if (user.role !== 'admin') {
    return { user: null, error: { status: 403, message: 'Доступ запрещён' } } as const;
  }
  return { user, error: null } as const;
}

// Публичное представление пользователя (без хеша пароля)
export function publicUser(user: { id: number; fullName: string; email: string; role: string }) {
  return { id: user.id, fullName: user.fullName, email: user.email, role: user.role };
}
