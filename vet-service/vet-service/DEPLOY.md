# Перенос «ВетГид» на бесплатный хостинг

Проект — стандартное приложение **Next.js 16 + Prisma + Tailwind**. Он собирается
на любом хостинге, который умеет запускать Node.js 20+. Единственный нюанс —
база данных: сейчас это файл SQLite, а на серверлесс-платформах файловая
система непостоянна, поэтому там используется бесплатный облачный PostgreSQL
(Neon). Сборка настроена так, что на хостинге база создаётся и наполняется
сама (`prisma db push` + seed при переменной `SEED_ON_BUILD=1`) — терминал
не нужен.

| Вариант | Хостинг | База | Карта/SMS | Особенности |
|---|---|---|---|---|
| **A (рекомендуется)** | Render Free | Neon PostgreSQL Free | не нужны | Бесплатно навсегда, без кредитов; «засыпает» после 15 мин простоя |
| B | Бесплатная VM/VPS (Oracle Always Free) | SQLite как есть | карта при регистрации | Полный контроль, ручная настройка |
| C | Netlify Free | Neon | не нужны | С 09.2025 — жёсткий лимит 300 кредитов/мес; при исчерпании сайт уходит в оффлайн |
| D | Vercel Hobby | Neon | SMS-подтверждение | Годится, если телефонная проверка проходит |

---

## Вариант A — Render + Neon (бесплатно навсегда, только браузер)

В репозитории уже есть `render.yaml` — Render подставит команды сборки сам.

### Шаг 1. GitHub — загрузите код

На странице репозитория нажмите **Add file → Upload files**
(или откройте `https://github.com/ЛОГИН/kursovaya/upload/main`).
Распакуйте `vetgid-src.zip`, выделите всё содержимое папки `vet-service`
(Ctrl+A) и перетащите в область загрузки — подпапки (app, components, lib,
prisma, public) сохранят структуру. Внизу **Commit changes** → ещё раз
**Commit changes**. Если файлы уже загружены — докиньте недостающие поверх
(как минимум `render.yaml`, `netlify.toml`, `next.config.ts`,
`prisma.config.ts`), они перезапишутся.

Проверьте: в корне репозитория лежат `package.json`, `render.yaml`,
`prisma/schema.prisma`, папки `app`, `components`, `lib`, `prisma`, `public`.

### Шаг 2. GitHub — смена провайдера базы

Откройте `prisma/schema.prisma` → карандаш (Edit in place) → в строке
`provider = "sqlite"` замените слово на `"postgresql"` → **Commit changes**.

### Шаг 3. Neon — бесплатная база PostgreSQL

1. **neon.tech** → Sign up → **Continue with GitHub** (карта не нужна).
2. **Create project** → регион `Europe (Frankfurt)`.
3. **Connect** → скопируйте строку **Pooled connection**, вида:

```
postgresql://user:pass@ep-xxx-pooler.eu-central-1.aws.neon.tech/neondb?sslmode=require
```

### Шаг 4. Render — бесплатный хостинг

1. **render.com** → **Get Started** → Sign up → **Sign up with GitHub**
   (или по почте; карта и SMS не нужны). Подтвердите e-mail, если попросит.
2. В шапке панели нажмите **New +** → **Web Service**
   (прямая ссылка: `https://dashboard.render.com/select-repo?type=web`).
3. Если GitHub ещё не подключён — **Connect GitHub** → установить приложение
   Render (доступ: All repositories или выбрать `kursovaya`).
4. Выберите репозиторий **kursovaya** → **Connect**. Если в репозитории есть
   `render.yaml`, Render предложит деплой по blueprint — поля уже заполнены.
   Если заполняете вручную:

| Поле | Значение |
|---|---|
| Language / Runtime | **Node** |
| Build Command | `npm install && npm run build` |
| Start Command | `npm start` |
| Instance Type | **Free** |

5. **Environment Variables** — добавьте:

| Key | Value |
|---|---|
| `DATABASE_URL` | строка подключения из Neon (шаг 3) |
| `SEED_ON_BUILD` | `1` |

6. **Create Web Service** (или **Apply** для blueprint). Сборка идёт ~5 минут:
   ставятся зависимости, в Neon создаются таблицы, база наполняется, Next.js
   собирается. Готовый сайт — по адресу вида `https://kursovaya-xxxx.onrender.com`.

### Шаг 5. Проверьте

- Список клиник на главной виден (данные из Neon).
- Вход: `admin@vetgid.ru` / `Admin_2026`.
- Изменение клиники в админ-панели сохраняется (база подключена).

### После проверки и важные особенности

- Удалите `SEED_ON_BUILD` (Environment → удалить → Save & Deploy), иначе
  каждый новый деплой сбрасывает данные к демо-состоянию.
- Free-инстанс «засыпает» после 15 минут без посетителей: первое открытие
  после паузы занимает около минуты, дальше работает быстро. Сайт при этом
  никогда не исчезает окончательно.
- Каждый `git push` в GitHub автоматически передеплоит сайт.

---

## Вариант B — бесплатная VM/VPS, SQLite остаётся как есть

Нужен хостинг, где вы получаете полноценный Linux-сервер (бесплатно навсегда —
Oracle Cloud Always Free ARM; регистрация требует карты для проверки личности).

```bash
sudo apt update && sudo apt install -y nodejs npm   # Node 20+
git clone https://github.com/ВАШ_ЛОГИН/kursovaya.git && cd kursovaya
npm install
npx prisma db push && node prisma/seed.js           # SQLite-файл создаётся на сервере
NEXT_OUTPUT=standalone npm run build
node .next/standalone/server.js                     # сайт на порту 3000
```

Для постоянной работы — pm2 и nginx на 80/443:

```bash
sudo npm i -g pm2
pm2 start ".next/standalone/server.js" --name vetgid
pm2 save && pm2 startup
```

Плюс: не нужен Postgres, файл базы хранится на сервере.

---

## Вариант C — Netlify Free (только с оговоркой)

С 4 сентября 2025 новые аккаунты Netlify — кредитная модель: **300 кредитов
в месяц, жёсткий лимит**. Производственный деплой стоит ~15 кредитов, трафик
и запросы тратят кредиты; при исчерпании все проекты показывают «Site not
available» до конца месяца. Для демонстрации курсового это ненадёжно. Если
всё же использовать: внизу главного экрана — вкладка **Import from Git** →
GitHub → репозиторий → переменные `DATABASE_URL` и `SEED_ON_BUILD=1` → Deploy
(команду сборки подставит `netlify.toml`).

---

## Вариант D — Vercel + Neon (если SMS-подтверждение проходит)

Загрузить код в GitHub, сменить provider на `"postgresql"`, создать проект в
Neon, на vercel.com (Continue with GitHub → Add New… → Project → Import)
указать `DATABASE_URL` и `SEED_ON_BUILD=1` → **Deploy**. Если при регистрации
Vercel требует телефонное подтверждение и SMS не приходит — используйте Render.

### Почему не другие

- **Railway**: только пробные $5, дальше платно.
- **Fly.io**: бесплатного тарифа больше нет, нужна карта.
- **Glitch**: хостинг приложений закрыт.
- Российские площадки (Amvera, Timeweb Cloud): удобны и доступны из РФ, но
  постоянного бесплатного тарифа нет — только стартовый баланс.

---

## Типичные проблемы

| Симптом | Причина и решение |
|---|---|
| Сборка падает с `P1001 can't reach database` | `DATABASE_URL` не задана или строка не из Neon (нужна Pooled connection с `?sslmode=require`) |
| `Error validating datasource` | В `schema.prisma` остался `provider = "sqlite"`, а URL — postgresql |
| Сайт открывается, но база «пустая» | Забыли `SEED_ON_BUILD=1` при первом деплое |
| После правки в админке данные пропали | Переменная `SEED_ON_BUILD` ещё задана — удалите её в Environment |
| На Render страница висит минуту при открытии | Сервис «проснулся» после простоя — это нормально для Free-тарифа |

Пароли проверочных учёток: `admin@vetgid.ru` / `Admin_2026`
и `user@vetgid.ru` / `User_2026` (после защиты проекта смените).
