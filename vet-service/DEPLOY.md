# Перенос «ВетГид» на другой бесплатный хостинг

Проект — стандартное приложение **Next.js 16 + Prisma + Tailwind**. Он собирается
на любом хостинге, который умеет запускать Node.js 20+. Единственный нюанс —
база данных: сейчас это файл SQLite. На серверлесс-платформах (Vercel, Netlify)
файловая система непостоянна, поэтому там используется бесплатный облачный
PostgreSQL (Neon). Ниже — два проверенных пути.

| Вариант | Хостинг | База | Карта | Особенности |
|---|---|---|---|---|
| **A (рекомендуется)** | Vercel Hobby | Neon PostgreSQL Free | не нужна | Без засыпаний, данные не удаляются |
| B | Бесплатная VM/VPS (например, Oracle Cloud Always Free) | SQLite как есть | нужна при регистрации | Полный контроль, больше ручной настройки |
| C | Render Free | — | не нужна | Сайт засыпает через 15 мин, Postgres удаляется через 30 дней — для курсовой не подходит |

---

## Вариант A — Vercel + Neon (100% бесплатно, ~20 минут)

### Шаг 0. Подготовьте проект

1. В `prisma/schema.prisma` замените одну строку:

```prisma
datasource db {
  provider = "postgresql"   // было "sqlite"
  url      = env("DATABASE_URL")
}
```

2. Проверьте, что в `package.json` есть:

```json
"postinstall": "prisma generate",
"build": "prisma generate && next build"
```

(в текущей версии проекта это уже сделано).

### Шаг 1. GitHub — загрузите код

1. Зарегистрируйтесь на github.com → **New repository** (имя: `vetgid`, Private можно).
2. Загрузите архив `vetgid-src.zip` (кнопка **uploading an existing file**) или через git:

```bash
cd vet-service
git init
git add -A
git commit -m "ВетГид: курсовой проект"
git remote add origin https://github.com/ВАШ_ЛОГИН/vetgid.git
git push -u origin main
```

### Шаг 2. Neon — бесплатная база PostgreSQL

1. Откройте **neon.tech** → Sign up → **Continue with GitHub** (карта не нужна).
2. **Create project** → регион выберите `Europe (Frankfurt)` — ближе к России.
3. На дашборде нажмите **Connect** → скопируйте строку **Pooled connection**,
   она вида:

```
postgresql://user:pass@ep-xxx-pooler.eu-central-1.aws.neon.tech/neondb?sslmode=require
```

4. Сразу наполните базу демонстрационными данными со своего компьютера:

```bash
cd vet-service
# в .env положите строку из Neon:
echo 'DATABASE_URL="postgresql://...?sslmode=require"' > .env
npm install
npx prisma db push      # создаст таблицы в Neon
node prisma/seed.js     # заполнит клиниками, статьями и учётками
```

В конце seed напечатает `Готово: {"users":2,...}` — значит база готова.

### Шаг 3. Vercel — бесплатный хостинг

1. **vercel.com** → Sign up → **Continue with GitHub**.
2. **Add New… → Project** → найдите репозиторий `vetgid` → **Import**.
3. В секции **Environment Variables** добавьте одну переменную:

| Name | Value |
|---|---|
| `DATABASE_URL` | строка подключения из Neon (та же, что в шаге 2) |

4. **Deploy**. Через 2–3 минуты получите адрес вида
   `https://vetgid.vercel.app` (или `vetgid-ваш-логин.vercel.app`).

### Шаг 4. Проверьте

- Главная открывается, список клиник виден (данные из Neon).
- Вход администратором: `admin@vetgid.ru` / `Admin_2026`.
- В админ-панели измените любую клинику — изменения сохраняются (значит, база подключена).

Готово. Каждый `git push` в GitHub автоматически передеплоит сайт на Vercel.

---

## Вариант B — бесплатная VM/VPS, SQLite остаётся как есть

Подходит, если не хотите менять базу. Тогда берётся любой хостинг, где вы
получаете полноценный Linux-сервер (бесплатный навсегда — Oracle Cloud
Always Free ARM VM; также бесплатные пробные VPS дают selectel/amvera и др.).

```bash
# на сервере (Ubuntu/Debian)
sudo apt update && sudo apt install -y nodejs npm   # Node 20+
git clone https://github.com/ВАШ_ЛОГИН/vetgid.git && cd vetgid
npm install
npx prisma db push && node prisma/seed.js           # SQLite-файл создаётся на сервере
npm run build
npm start                                           # сайт на порту 3000
```

Для постоянной работы используйте pm2 и постоянный порт 80/443 через nginx:

```bash
sudo npm i -g pm2
pm2 start npm --name vetgid -- start
pm2 save && pm2 startup
```

Плюс: не нужен Postgres, файл `dev.db` хранится на сервере.
Минус: регистрация в Oracle требует банковской карты (для проверки личности).

---

## Вариант C — почему не Render/Railway/Netlify

- **Render Free**: сервис засыпает после 15 минут без трафика (первое открытие
  висит ~50 секунд), а бесплатный PostgreSQL удаляется через 30 дней —
  данные курсового проекта будут потеряны.
- **Railway**: только пробные $5, дальше платно.
- **Netlify**: работает, но функции и лимиты хуже, чем у Vercel, а тот же Neon
  придётся подключать вручную.
- Российские площадки (Amvera, Timeweb Cloud): амвера даёт стартовый баланс
  новому проекту, но постоянного бесплатного тарифа нет.

---

## Типичные проблемы

| Симптом | Причина и решение |
|---|---|
| `PrismaClientInitializationError` на Vercel | Не задана `DATABASE_URL` в Environment Variables проекта |
| `Error validating datasource` | В `schema.prisma` остался `provider = "sqlite"`, а URL — postgresql |
| Ошибка TLS | В строке Neon обязательно `?sslmode=require` |
| Кнопки логина не работают | Проверьте, что seed выполнялся против той же базы, что указана на хостинге |
| База «пустая» на Vercel, а локально есть | seed был запущен локально с SQLite `file:`, а не со строкой Neon |

Пароли проверочных учёток менять не нужно: `admin@vetgid.ru` / `Admin_2026`
и `user@vetgid.ru` / `User_2026` (после защиты проекта смените).
