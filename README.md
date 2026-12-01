<div align="center">

# 🦛 HippoJobs

**AI-ассистент для поиска работы: вакансии → анализ → адаптация резюме → отклик**

[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Vite](https://img.shields.io/badge/Vite-6-646CFF?logo=vite&logoColor=white)](https://vite.dev)
[![Express](https://img.shields.io/badge/Express-4-000000?logo=express&logoColor=white)](https://expressjs.com)
[![Gemini](https://img.shields.io/badge/Google%20Gemini-Flash-4285F4?logo=google&logoColor=white)](https://ai.google.dev)
[![Tailwind](https://img.shields.io/badge/Tailwind%20CSS-4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com)

</div>

---

## 📌 О проекте

**HippoJobs** — full-stack SPA для международного поиска работы. Сервис собирает вакансии из
живых API-источников, отсекает нерелевантное, ранжирует результаты и помогает подготовить
пакет документов под конкретную вакансию.

Ключевой принцип: **никаких фейковых вакансий и битых ссылок**. Каждая ссылка проходит
проверку по белому списку официальных карьерных порталов и ATS-платформ.

---

## ✨ Возможности

### 🔍 Поиск вакансий
- **Живые источники данных** (параллельный опрос):
  - HeadHunter — `api.hh.ru` / `hh.kz`
  - Arbeitnow — `arbeitnow.com/api/job-board-api`
  - Remotive — `remotive.com/api/remote-jobs`
  - Jobicy — `jobicy.com/api/v2/remote-jobs`
- **Никакой AI-генерации вакансий** — Gemini используется только для перевода карточек,
  разбора резюме и адаптации документов; выдачу формируют исключительно живые источники.
- **Строгая фильтрация релевантности** — отсекаются sales / HR / legal / ops / medical
  вакансии, если кандидат ищет инженерную роль.
- **Дедупликация** по связке «компания + должность».
- **Форматы работы**: remote / onsite / hybrid / все.
- **Фильтры**: без просрочек, без обязательного местного языка, без постдоков.

### 📄 Адаптация документов
- Загрузка резюме в **PDF / DOCX / TXT / MD** (PDF — нативно через Gemini multimodal,
  DOCX — через `mammoth`).
- ИИ-извлечение структурированного профиля кандидата.
- Генерация **адаптированного резюме**, **сопроводительного письма** и
  **стратегических заметок** (вопросы на интервью, чек-лист подачи).
- Оптимизация под ATS-ключевые слова.
- Выбор языка (EN/RU) и тональности письма.

### 📊 Трекинг и архив
- Канбан-трекер откликов со статусами и дедлайнами.
- Экспорт в PDF, Markdown, CSV и `.ics` (календарь).
- Архив сгенерированных пакетов документов с файловым деревом.
- Стандарт именования файлов: латиница + `YYYY-MM-DD`.

---

## 🏗 Архитектура

```text
Резюме (PDF/DOCX/TXT)
        │
        ▼
  Профиль кандидата  ──►  Поисковый запрос
        │                       │
        │                       ▼
        │            ┌──────────────────────┐
        │            │  Живые API-источники │
        │            │  hh.ru · Arbeitnow   │
        │            │  Remotive · Jobicy   │
        │            └──────────┬───────────┘
        │                       │
        │            ┌──────────▼───────────┐
        └───────────►│  Фильтр релевантности│
                     │  + дедупликация      │
                     │  + проверка URL      │
                     └──────────┬───────────┘
                                ▼
                        Ранжированная выдача
                                │
                                ▼
                   Адаптация CV + Cover Letter
                                │
                                ▼
                    Трекер откликов / Архив
```

**Стек:**

| Слой | Технологии |
|---|---|
| Frontend | React 19, TypeScript, Tailwind CSS v4, lucide-react, motion, jsPDF |
| Backend | Express 4, `@google/genai` (Gemini), mammoth, tsx (dev), esbuild (prod) |
| Хранение | `localStorage` (профили, трекер, архив, история поиска) |

---

## 🚀 Быстрый старт

### Требования
- Node.js **20+**
- Ключ Google Gemini API ([получить](https://aistudio.google.com/apikey))

### Установка

```bash
git clone https://github.com/nadiopt-cell/Hippojobs.git
cd Hippojobs
npm install
```

### Настройка окружения

```bash
cp .env.example .env
```

Откройте `.env` и укажите ключ:

```env
GEMINI_API_KEY="ваш_ключ"
```

### Запуск

```bash
npm run dev
```

Приложение будет доступно на **http://localhost:3000**.

### Продакшн-сборка

```bash
npm run build   # vite build + esbuild server.ts -> server.cjs
npm start       # node server.cjs
```

---

## 📜 Скрипты

| Команда | Назначение |
|---|---|
| `npm run dev` | Dev-сервер (`tsx server.ts`) с Vite middleware на порту 3000 |
| `npm run build` | Сборка фронтенда (Vite) + бандл сервера (esbuild) |
| `npm start` | Запуск продакшн-сервера из `dist/server.cjs` |
| `npm run lint` | Проверка типов (`tsc --noEmit`) |
| `npm run preview` | Превью собранного Vite-фронтенда |
| `npm run clean` | Очистка `dist/` |

---

## 🔌 API-эндпоинты

Все маршруты находятся в `server.ts`.

| Метод | Путь | Описание |
|---|---|---|
| `GET` | `/api/health` | Проверка работоспособности сервера |
| `POST` | `/api/vacancies/search` | Поиск и агрегация вакансий |
| `POST` | `/api/vacancies/translate` | Перевод карточки вакансии на русский |
| `POST` | `/api/resume/parse` | Парсинг резюме (PDF/DOCX/TXT/MD) в профиль |
| `POST` | `/api/tailor` | Адаптация CV + Cover Letter + заметки |

### Пример запроса поиска

```bash
curl -X POST http://localhost:3000/api/vacancies/search \
  -H "Content-Type: application/json" \
  -d '{
    "role": "Senior Full-Stack Engineer",
    "locations": "Worldwide Remote",
    "workFormat": "remote",
    "candidateSkills": "TypeScript, React, Node.js, PostgreSQL"
  }'
```

---

## 📁 Структура проекта

```text
HippoJobs/
├── server.ts                    # Express API + Gemini + живые источники вакансий
├── index.html                   # HTML-точка входа
├── package.json
├── tsconfig.json
├── vite.config.ts
├── .env.example                 # Шаблон переменных окружения
├── AGENTS.md                    # Правила для ИИ-агентов
├── PROJECT_DOCUMENTATION.md     # Подробная техническая документация
│
├── src/
│   ├── main.tsx                 # Вход React
│   ├── App.tsx                  # Корневой компонент, вкладки, состояние
│   ├── index.css                # Tailwind CSS v4
│   ├── types.ts                 # Модели данных
│   │
│   ├── components/
│   │   ├── Header.tsx           # Шапка и навигация
│   │   ├── JobSearchTab.tsx     # Поиск, фильтры, пресеты доменов
│   │   ├── VacancyDetailModal.tsx # Карточка вакансии
│   │   ├── TailorTab.tsx        # Адаптация CV и Cover Letter
│   │   ├── DeadlinesTab.tsx     # Трекер и дедлайны
│   │   ├── DocumentArchiveTab.tsx # Архив документов и экспорт
│   │   └── FiltersTab.tsx       # Правила и фильтры
│   │
│   ├── data/
│   │   └── defaultTemplates.ts  # Демо-профили и начальные вакансии
│   │
│   └── utils/
│       ├── urlUtils.ts          # Проверка и нормализация URL вакансий
│       ├── relevanceEngine.ts   # Движок релевантности и ранжирования
│       ├── fileNaming.ts        # Именование файлов (YYYY-MM-DD)
│       └── exportUtils.ts       # Экспорт PDF / CSV / ICS
│
├── docs/                        # Примеры сгенерированных пакетов документов
├── reports/                     # Примеры отчётов
├── work/                        # Примеры данных и шаблонов
└── research/                    # Исследования источников вакансий
```

---

## 🛡 Принципы качества данных

1. **Никаких выдуманных вакансий.** Если живые источники и Gemini вернули 0 результатов —
   сервис честно сообщает «нет совпадений», а не подставляет демо-данные.
2. **Белый список URL.** Ссылка принимается, только если она ведёт на:
   - официальный карьерный портал компании;
   - ATS-борд (`jobs.lever.co`, `boards.greenhouse.io`, `apply.workable.com`, `jobs.ashbyhq.com`);
   - реальную вакансию на `hh.ru` / `hh.kz` / `linkedin.com/jobs/view`.
3. **Иначе — Google-поиск по точной вакансии**, а не битая ссылка.
4. **Фильтр нерелевантности.** Отсекаются sales, marketing, HR, legal, ops, медицинские
   и административные вакансии, если профиль кандидата — инженерный.
5. **Оценка соответствия — только по фактам.** Неизвестные параметры (язык, степень,
   опыт) не считаются плюсом; уверенность оценки показывается отдельно.

---

## 🔐 Безопасность

- `GEMINI_API_KEY` используется **только на сервере** и не передаётся в браузер.
- `.env`, `token.txt` и прочие секреты исключены через `.gitignore`.
- Все запросы к Gemini идут через серверные `/api/*` маршруты.

---

## 🗺 Дорожная карта

См. [ROADMAP.md](ROADMAP.md) — 30-дневный план развития проекта.

Кратко:
- [x] Мультиисточниковый поиск вакансий
- [x] ИИ-адаптация резюме и сопроводительных писем
- [x] Трекер откликов и архив документов
- [ ] Интеграция Google Drive *(временно отключена, будет настроена позже)*
- [ ] Аутентификация и серверное хранение
- [ ] Уведомления о новых вакансиях

---

## 🤝 Вклад в проект

1. Форкните репозиторий.
2. Создайте ветку: `git checkout -b feature/my-feature`.
3. Закоммитьте изменения: `git commit -m "feat: описание"`.
4. Отправьте: `git push origin feature/my-feature`.
5. Откройте Pull Request.

Перед PR убедитесь, что проходят:

```bash
npm run lint
npm run build
```

---

## 📄 Лицензия

Проект распространяется без явной лицензии. Все права принадлежат авторам.
