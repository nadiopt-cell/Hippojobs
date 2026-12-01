# HippoJobs — техническая документация

> Актуально на 2026-12-01. Версия 0.1.1.

Полное описание архитектуры, модулей и API сервиса **HippoJobs** — AI-ассистента для
международного поиска работы.

---

## 1. Архитектура

Приложение построено как **Full-Stack SPA (React + TypeScript + Vite + Express)**.

```text
┌─────────────────────────────────────────────────────────────┐
│                        Браузер (SPA)                        │
│  React 19 · TypeScript · Tailwind CSS v4 · lucide-react     │
│  Состояние: localStorage (профиль, трекер, архив, история)   │
└───────────────────────────┬─────────────────────────────────┘
                            │  fetch /api/*
┌───────────────────────────▼─────────────────────────────────┐
│                    Express-сервер (порт 3000)               │
│  · Gemini SDK (@google/genai) — только на сервере           │
│  · Живые фетчеры: hh.ru, Arbeitnow, Remotive, Jobicy        │
│  · Парсинг резюме: mammoth (DOCX), Gemini multimodal (PDF)  │
│  · Проверка URL по белому списку                            │
└─────────────────────────────────────────────────────────────┘
```

### Компоненты

| Слой | Технологии |
|---|---|
| Frontend | React 19, TypeScript 5.8, Tailwind CSS v4, lucide-react, motion, jsPDF |
| Backend | Express 4, `@google/genai`, mammoth, dotenv |
| Сборка | Vite 6 (клиент), esbuild (сервер), tsx (dev) |
| Хранение | `localStorage` (клиентское персистентное состояние) |

---

## 2. Структура проекта

```text
HippoJobs/
├── server.ts                     # Express API + Gemini + живые фетчеры
├── index.html                    # HTML-точка входа
├── package.json                  # Зависимости и npm-скрипты
├── tsconfig.json                 # Конфигурация TypeScript
├── vite.config.ts                # Vite + React + Tailwind плагины
├── .env.example                  # Шаблон переменных окружения
├── .gitignore
├── README.md                     # Основная документация
├── AGENTS.md                     # Правила для ИИ-агентов
├── PROJECT_DOCUMENTATION.md      # Этот файл
├── ROADMAP.md                    # 30-дневный план развития
│
├── src/
│   ├── main.tsx                  # Вход React
│   ├── App.tsx                   # Корневой компонент, вкладки, состояние
│   ├── index.css                 # Tailwind CSS v4
│   ├── types.ts                  # Модели данных
│   │
│   ├── components/
│   │   ├── Header.tsx            # Шапка, навигация, дата
│   │   ├── JobSearchTab.tsx      # Поиск, фильтры, доменные пресеты
│   │   ├── VacancyDetailModal.tsx# Карточка вакансии
│   │   ├── TailorTab.tsx         # Адаптация CV + Cover Letter
│   │   ├── DeadlinesTab.tsx      # Трекер и дедлайны
│   │   ├── DocumentArchiveTab.tsx# Архив документов, экспорт
│   │   └── FiltersTab.tsx        # Правила и фильтры
│   │
│   ├── data/
│   │   └── defaultTemplates.ts   # Демо-профили и начальные вакансии
│   │
│   └── utils/
│       ├── urlUtils.ts           # Санитизация URL, белый список порталов
│       ├── relevanceEngine.ts    # Релевантность и ранжирование
│       ├── fileNaming.ts         # Именование файлов YYYY-MM-DD
│       └── exportUtils.ts        # PDF / CSV / ICS экспорт
│
├── docs/                         # Примеры пакетов документов
├── reports/                      # Примеры отчётов
├── work/                         # Примеры данных и шаблонов
└── research/                     # Исследования источников вакансий
```

---

## 3. Скрипты

| Команда | Назначение |
|---|---|
| `npm run dev` | Dev-сервер `tsx server.ts` на порту 3000 с Vite middleware |
| `npm run build` | `vite build` + `esbuild server.ts` → `dist/server.cjs` |
| `npm start` | Запуск продакшн-сервера `node dist/server.cjs` |
| `npm run lint` | `tsc --noEmit` — проверка типов |
| `npm run preview` | Превью собранного фронтенда |
| `npm run clean` | Очистка `dist/` |

---

## 4. API-эндпоинты

Все маршруты реализованы в `server.ts`.

### `GET /api/health`
Проверка работоспособности.

```json
{ "status": "ok", "time": "2026-10-30T12:00:00.000Z" }
```

### `GET /api/ai-status`
Сообщает, есть ли серверный fallback-ключ и требуется ли ключ пользователя.

```json
{ "aiEnabled": false, "serverKey": false, "provider": null, "model": null, "requireUserKey": false }
```

### `POST /api/ai-test`
Проверяет пользовательский ключ (BYOK) одним коротким запросом. Ключ не сохраняется.

### `POST /api/ai-models`
Возвращает список моделей, доступных ключу пользователя: Gemini (generateContent) или
OpenAI-совместимый `/models`. Нужен, чтобы выбрать рабочую модель, если дефолтная
недоступна в регионе.

### `POST /api/vacancies/search`
Основной поиск. Параллельно опрашивает живые источники и Gemini-агрегатор.

**Запрос:**
```json
{
  "role": "Senior Full-Stack Engineer",
  "locations": "Worldwide Remote",
  "experienceLevel": "Mid-Senior",
  "workFormat": "remote",
  "candidateSkills": "TypeScript, React, Node.js",
  "additionalKeywords": "SaaS",
  "customFilters": "",
  "targetSources": []
}
```

**Ответ:**
```json
{
  "success": true,
  "vacancies": [ /* Vacancy[] */ ],
  "count": 18,
  "totalFound": 18,
  "companiesCount": 14,
  "sourcesBreakdown": { "HeadHunter (hh.ru - Прямая ссылка)": 6 },
  "sourceDiagnostics": { "hh": { "status": "ok", "httpStatus": 200 } },
  "date": "2026-10-30"
}
```

**Пайплайн обработки:**
1. Параллельный опрос 15 живых источников.
2. Проверка URL (`verifyAndCleanUrl`) по белому списку.
3. Фильтрация нерелевантных вакансий (общий `isUniversallyRelevantJob`).
4. Дедупликация «компания + должность».
5. Расчёт оценки соответствия по 6 факторам и сортировка по ней (см. §5.1).

### `POST /api/vacancies/translate`
Перевод карточки вакансии на русский (titleRu, descriptionRu, keyRequirementsRu и др.).

### `POST /api/resume/parse`
Парсинг резюме в структурированный профиль.

- PDF — нативно через Gemini multimodal (`inlineData: application/pdf`).
- DOCX — `mammoth.extractRawText`.
- TXT/MD — прямое чтение.
- Fallback — эвристический парсер (`parseResumeFallback`).

### `POST /api/tailor`
Генерация адаптированного резюме, сопроводительного письма и заметок.

**Запрос:**
```json
{
  "candidateProfile": { /* CandidateProfile */ },
  "jobTitle": "Senior Full-Stack Engineer",
  "company": "Stripe",
  "jobDescription": "...",
  "jobUrl": "https://stripe.com/jobs/search",
  "language": "en",
  "tone": "confident-professional"
}
```

**Ответ:** `tailoredResumeMarkdown`, `coverLetterMarkdown`, `notesMarkdown`,
`atsKeywords`, `customizationSummary`, `suggestedDeadline`.

---

## 5. Модели данных (`src/types.ts`)

### `Vacancy`
Поля: `id`, `title`/`titleRu`, `company`, `location`/`locationRu`, `isRemote`, `workFormat`,
`visaSponsorship`/`visaSponsorshipRu`, `hasRelocation`, `region`, `url`, `deadline`,
`languageRequirements`, `localLanguageRequired`, `educationLevel`, `salaryRange`,
`keyRequirements`/`keyRequirementsRu`, `tags[]` (реальные метаданные источника: домен,
департамент, категория), `matchScore`, `matchReason`, `matchAnalysis`, `source`,
`description`/`descriptionRu`, `status`.

### 5.1 Explainable matching v2

`computeExplainableMatch` (`src/utils/relevanceEngine.ts`) считает шесть факторов:
навыки, домен, опыт, язык, образование и формат работы. Правила:

- каждый фактор оценивается только по данным, которые реально есть в вакансии и профиле;
- если данных нет, фактор помечается как неизвестный и **не участвует** во взвешенном
  среднем (он не считается ни плюсом, ни минусом);
- число известных факторов и `confidence` (`high` / `medium` / `low`) возвращаются вместе
  с оценкой;
- `matchReason` — это краткое объяснение по фактам, а не текст адаптера;
- жёстких констант и нижней границы (например, «минимум 72%») нет.

`tags` используются для фильтрации и матчинга, но в интерфейсе показываются как
«метаданные источника», а не как требования к кандидату.

Тесты: `npm test` (`src/utils/relevanceEngine.test.ts`).

### `CandidateProfile`
`fullName`, `targetTitle`, `summary`, `email`, `phone`, `location`, `skills[]`,
`experience[]`, `education[]`, `languages[]`.

### `TailoredPackage`
`id`, `vacancyId`, `jobTitle`, `company`, `date`, `folderName`, `resumeFileName`,
`coverLetterFileName`, `notesFileName`, `tailoredResumeMarkdown`, `coverLetterMarkdown`,
`notesMarkdown`, `atsKeywords[]`, `customizationSummary`, `suggestedDeadline`.

### `JobTrackerItem`
`id`, `vacancyId`, `title`, `company`, `location`, `url`, `deadline`, `status`,
`dateAdded`, `notes`, `packageId`.

---

## 6. Модули фронтенда

### 🔍 Поиск вакансий (`JobSearchTab.tsx`)
- Доменные пресеты: Earth Observation & GIS, Full-Stack, Fintech, AI/ML, DevOps.
- Пресеты локаций: мир, Европа, Канада, Азия/ОАЭ, Казахстан, Германия.
- Форматы работы: все / remote / onsite / hybrid.
- Мультиязычное отображение карточек (Smart EN/RU, RU, оригинал).
- Пакетные действия: в трекер, в адаптацию.

### 📄 Карточка вакансии (`VacancyDetailModal.tsx`)
- Полное описание, требования, виза/релокация, зарплата, дедлайн.
- Перевод на русский по запросу.
- Копирование карточки в буфер обмена.
- Прямые ссылки: официальный портал, Google-поиск, LinkedIn.

### ✍️ Адаптация (`TailorTab.tsx`)
- Вход: вакансия (из поиска или вручную).
- Язык (EN/RU) и тональность письма.
- Выход: резюме, cover letter, заметки, ATS-ключевые слова.
- Редактирование результата, сохранение в архив, экспорт PDF/MD.

### 📅 Трекер (`DeadlinesTab.tsx`)
- Канбан и список, статусы: to_apply → applied → interviewing → offer / rejected.
- Расчёт оставшихся дней, подсветка срочных дедлайнов.
- Экспорт `.ics` и ссылка в Google Calendar.

### 📚 Архив (`DocumentArchiveTab.tsx`)
- Дерево файлов `docs/`, `reports/`, `work/`.
- Просмотр содержимого, скачивание MD/PDF.
- Экспорт вакансий в CSV.

---

## 7. Принципы качества данных

1. **Никаких фейковых вакансий.** 0 результатов — честный пустой ответ.
2. **Белый список URL** (`verifyAndCleanUrl`):
   - официальные карьерные порталы;
   - ATS: `jobs.lever.co`, `boards.greenhouse.io`, `apply.workable.com`, `jobs.ashbyhq.com`;
   - реальные вакансии `hh.ru` / `hh.kz` / `linkedin.com/jobs/view`.
3. Иначе — Google-поиск по точной вакансии (`isPlaceholder: true`).
4. **Фильтр нерелевантности** — отсекает sales / HR / legal / ops / medical / clerical.
5. **Дедупликация** по «компания + должность».

---

## 8. Переменные окружения

| Переменная | Обязательна | Описание |
|---|---|---|
| `GEMINI_API_KEY` | Нет | Серверный fallback-ключ Google Gemini |
| `GEMINI_MODEL` | Нет | Основная Gemini-модель (по умолчанию `gemini-3.8-flash`) |
| `GEMINI_FALLBACK_MODEL` | Нет | Резервная Gemini-модель |
| `OPENAI_API_KEY` | Нет | Серверный fallback для OpenAI-совместимого провайдера |
| `OPENAI_BASE_URL` | Нет | Base URL провайдера (по умолчанию `https://api.openai.com/v1`) |
| `OPENAI_MODEL` | Нет | Модель OpenAI-совместимого провайдера |
| `REQUIRE_USER_AI_KEY` | Нет | `true` — использовать только ключ пользователя (BYOK); безопасный дефолт |
| `TRUST_PROXY` | Нет | Число доверенных прокси для `req.ip`; пусто — заголовкам не доверяем |
| `ALLOW_PRIVATE_AI_BASE_URL` | Нет | `true` — разрешить локальные/приватные `baseUrl` для BYOK |
| `PORT` | Нет | Порт сервера (по умолчанию 3000) |
| `NODE_ENV` | Нет | `development` / `production` |

---

## 9. Статус и ограничения

### Работает
- Мультиисточниковый поиск вакансий.
- ИИ-адаптация резюме и сопроводительных писем.
- Парсинг резюме PDF/DOCX/TXT/MD.
- Трекер откликов, архив, экспорт PDF/CSV/ICS.
- Проверка URL и фильтрация нерелевантных вакансий.

### AI-ключи (BYOK)
- Ключ пользователя приходит в поле `aiOverride` каждого AI-запроса, используется на один
  вызов и не сохраняется на сервере; ошибки проходят через `redactSecrets`.
- Поддерживаются Google AI и любые OpenAI-совместимые API (`/chat/completions`, JSON mode).
- `/api/ai-test` проверяет ключ, `/api/ai-models` показывает доступные модели, `/api/ai-status` сообщает о серверном fallback.
- AI-эндпоинты и поиск ограничены rate limit; `Cache-Control: no-store` на всех `/api`.
- `baseUrl` проверяется на приватные/loopback/link-local адреса (DNS lookup); тело ответа
  провайдера не возвращается клиенту.
- Резюме: 10 МБ, проверка сигнатур PDF/DOCX, до 50 страниц PDF и 200 тыс. символов.
- Security-заголовки и CSP в production; `X-Powered-By` отключён.

### Временно отключено
- **Google Drive и Firebase Auth** — интеграция удалена, будет настроена позже.

### Планы
- Серверное хранение и аутентификация.
- Уведомления о новых вакансиях.
- Дополнительные источники (см. `research/`).
