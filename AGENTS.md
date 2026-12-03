# AI Agent Instructions & Architecture Guidelines

## Project Overview

**HippoJobs** — full-stack SPA (React + TypeScript + Vite + Express) для международного поиска
работы: агрегация вакансий из живых API, ИИ-адаптация резюме и сопроводительных писем,
трекинг откликов и архив документов.

---

## Core Rules for Subsequent Agent Turns

### 1. Port & Host Constraints
- Приложение ДОЛЖНО слушать `process.env.PORT`, если он задан, иначе `3000`, на хосте `0.0.0.0`.
- Локальный порт по умолчанию — `3000`; менять этот дефолт запрещено.

### 2. Full-Stack Architecture
- Все API-маршруты живут в `server.ts` под `/api/*`.
- Все вызовы Gemini SDK ОБЯЗАНЫ выполняться на сервере через `@google/genai`.
- Секрет `process.env.GEMINI_API_KEY` доступен только серверу.
- BYOK: ключ пользователя приходит в `aiOverride`, используется на один запрос, не сохраняется
  и не логируется. Серверный `GEMINI_API_KEY` — только fallback. Ошибки провайдера обязаны
  проходить через `redactSecrets` (`src/utils/aiSecurity.ts`).
- **SSRF:** `baseUrl` из BYOK обязан проходить `assertSafeAiBaseUrl`; приватные, loopback и
  link-local адреса запрещены без `ALLOW_PRIVATE_AI_BASE_URL=true`. Тело ответа провайдера
  нельзя возвращать клиенту.
- **Rate limit:** идентификатор клиента — только `req.ip`; `x-forwarded-for` учитывается
  лишь при явном `TRUST_PROXY`. Не отключать лимиты на AI-эндпоинты и поиск.
- **Файлы:** лимит 10 МБ, проверка сигнатур PDF/DOCX, PDF ≤ 50 страниц и 200 тыс. символов.

### 3. Vacancy Data Integrity (критично)
- **НИКОГДА** не генерировать фейковые вакансии, несуществующие URL или mock-эндпоинты.
- Использовать только проверенные карьерные порталы (Lever, Greenhouse, Workable, Ashby,
  Welcome to the Jungle, официальные домены компаний).
- `src/utils/urlUtils.ts` и `server.ts` (`verifyAndCleanUrl`) должны оставаться
  устойчивыми: при сомнении — Google-поиск по точной вакансии, а не выдуманный путь.
- Если живые источники вернули 0 результатов — честно вернуть пустой массив,
  а не подставлять демо-данные.
- AI **не генерирует вакансии.** Недопустимо поручать LLM придумывать названия, компании,
  дедлайны, зарплаты или визовые условия.
- **`matchScore` нельзя задавать константой в адаптере.** Оценка считается только в
  `computeExplainableMatch`; неизвестные факторы исключаются из среднего, а не считаются
  положительными. Адаптеры передают реальные метаданные через `tags`, не через
  `keyRequirements`.

### 4. Styling & UI
- Tailwind CSS v4 подключён через `@tailwindcss/vite` и `@import "tailwindcss";` в `src/index.css`.
- Иконки — строго из `lucide-react`.
- Анимации — через `motion/react`.

### 5. Google Drive / Auth — ВРЕМЕННО ОТКЛЮЧЕНО
- Интеграция Google Drive и Firebase Auth удалена из проекта и будет настроена позже.
- Не добавлять обратно `firebase`, `src/services/googleAuth.ts`, `src/services/googleDrive.ts`,
  `src/components/GoogleDriveModal.tsx` без явного запроса.

### 6. Build & Verification Workflow
- `npm run lint` (`tsc --noEmit`) — должно быть 0 ошибок TypeScript.
- `npm run build` — Vite-клиент и esbuild-сервер должны собираться без ошибок.

---

## Key Files Reference

| Файл | Назначение |
|---|---|
| `server.ts` | Express-сервер, Gemini 3.8 Flash, `/api/*`, живые фетчеры вакансий |
| `src/types.ts` | Центральные модели (Vacancy, CandidateProfile, TailoredPackage, JobTrackerItem) |
| `src/components/JobSearchTab.tsx` | Поиск вакансий, фильтры, доменные пресеты |
| `src/components/VacancyDetailModal.tsx` | Карточка вакансии, перевод, копирование |
| `src/components/TailorTab.tsx` | Адаптация резюме и Cover Letter |
| `src/components/DeadlinesTab.tsx` | Канбан-трекер и дедлайны |
| `src/components/DocumentArchiveTab.tsx` | Архив документов и экспорт |
| `src/utils/urlUtils.ts` | Санитизация URL, белый список карьерных порталов |
| `src/utils/relevanceEngine.ts` | Движок релевантности и ранжирования |

---

## Live Vacancy Sources

Параллельно опрашиваются (`Promise.allSettled` в `POST /api/vacancies/search`):

1. **HeadHunter** — `https://api.hh.ru/vacancies`
2. **Arbeitnow** — `https://www.arbeitnow.com/api/job-board-api`
3. **Remotive** — `https://remotive.com/api/remote-jobs`
4. **Jobicy** — `https://jobicy.com/api/v2/remote-jobs`

Gemini **не генерирует вакансии**: он используется только для перевода карточек,
разбора резюме и адаптации документов.

---

## Environment

```env
# Server-side fallback keys (optional, BYOK works without them)
GEMINI_API_KEY="..."
OPENAI_API_KEY=""
OPENAI_BASE_URL="https://api.openai.com/v1"
OPENAI_MODEL="gpt-4o-mini"
REQUIRE_USER_AI_KEY="false"
PORT=3000
NODE_ENV=development
```

Секреты (`.env`, `token.txt`) исключены через `.gitignore`.
