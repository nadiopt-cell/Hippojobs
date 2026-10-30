# HippoJobs — план развития на 30 дней

## Финальная цель проекта

За 30 дней превратить простой AI-парсер вакансий в полноценный **AI career assistant**, используя vibe-coding как основной способ разработки.

Итоговый продукт:

> CV → AI понимает профиль человека → ищет вакансии на нескольких источниках → ищет Jobs / PhD / Postdoc → применяет гибкие фильтры → ранжирует вакансии → объясняет, почему вакансия подходит → сохраняет результаты и поиски → уведомляет о новых возможностях.

При этом лендинг HippoJobs развивается параллельно с основным приложением и постепенно превращается в полноценную публичную оболочку продукта.

---

# Неделя 1 — фундамент и мульти-источниковый поиск

## День 1 — аудит существующего проекта

- [ ] Разобраться, как устроен текущий парсинг hh.ru
- [ ] Проверить загрузку и парсинг CV
- [ ] Проверить работу AI-агента
- [ ] Проверить хранение данных
- [ ] Проверить UI
- [ ] Зафиксировать технический долг
- [ ] Разделить задачи на:
  - работает
  - работает плохо
  - отсутствует

### Результат

Понятная карта текущего проекта и список технических проблем.

---

## День 2 — архитектура

Привести проект к общей архитектуре:

```text
CV
 ↓
User Profile
 ↓
Job Sources
 ↓
Normalize
 ↓
Filter
 ↓
AI Matching
 ↓
Ranking
 ↓
Dashboard
```

Спроектировать единый объект `Vacancy / Job`.

Все источники должны приводиться к единому формату.

Пример полей:

- title
- company / institution
- location
- country
- remote_type
- employment_type
- salary
- description
- requirements
- language_requirements
- source
- url
- publication_date
- deadline
- position_type
- academic_type
- tags

### Результат

Добавление нового источника не требует переписывать всю систему.

---

## День 3 — технический долг

- [ ] Убрать дублирование
- [ ] Нормализовать структуру проекта
- [ ] Привести обработку ошибок к единому виду
- [ ] Настроить `.env`
- [ ] Добавить/обновить README
- [ ] Проверить Git
- [ ] Сделать первый release/tag

### Milestone

**HippoJobs v0.1 — working prototype**

---

## День 4 — JobSource

Создать общий интерфейс источника вакансий:

```text
JobSource
 ├── HHSource
 ├── Source2
 ├── Source3
 └── AcademicSource
```

Продумать методы:

```text
search()
fetch()
normalize()
```

---

## День 5 — первый дополнительный источник

- [ ] Выбрать первый источник кроме hh.ru
- [ ] Реализовать адаптер
- [ ] Получить вакансии
- [ ] Привести их к общей структуре
- [ ] Вывести в существующий dashboard

---

## День 6 — второй источник

- [ ] Подключить второй источник
- [ ] Проверить единый формат данных
- [ ] Обработать ошибки конкретного источника

Цель:

> Один пользовательский поиск → несколько источников → единая выдача.

---

## День 7 — дедупликация и weekly review

- [ ] Найти дублирующиеся вакансии
- [ ] Реализовать дедупликацию
- [ ] Проверить одинаковые вакансии на разных сайтах
- [ ] Исправить основные баги

### Weekly review

Зафиксировать:

- что сделал AI;
- что сделала я;
- где пришлось вмешиваться;
- что оказалось сложнее ожидаемого;
- чему научилась.

---

# Неделя 2 — фильтры и умный поиск

## День 8 — формат работы

Добавить фильтры:

- [ ] Office
- [ ] Remote
- [ ] Hybrid
- [ ] Any

---

## День 9 — язык

Добавить:

- [ ] Local language required
- [ ] English sufficient
- [ ] Language not specified
- [ ] Any

Дополнительно:

- [ ] список языков
- [ ] определение языковых требований из описания вакансии

---

## День 10 — география

Добавить:

- [ ] страна
- [ ] город
- [ ] регион
- [ ] remote worldwide
- [ ] несколько стран одновременно

---

## День 11 — тип позиции

Добавить:

- [ ] Job
- [ ] Internship
- [ ] PhD
- [ ] Postdoc
- [ ] Researcher
- [ ] Academic position

---

## День 12 — дополнительные фильтры

Добавить:

- [ ] salary
- [ ] experience level
- [ ] include keywords
- [ ] exclude keywords
- [ ] employment type

### Результат

Пользователь может собирать собственный поисковый запрос.

---

## День 13 — сохранённые поиски

Добавить возможность сохранять набор фильтров.

Примеры:

```text
🌲 GIS / Remote / Europe / English
🎓 PhD / Forestry / Europe / English
🛰 Remote sensing / Research / EU
```

---

## День 14 — weekly review

- [ ] Проверить фильтры на реальных вакансиях
- [ ] Найти конфликтующие фильтры
- [ ] Исправить UX
- [ ] Проверить производительность
- [ ] Сделать Git release

### Milestone

**HippoJobs v0.3 — multi-source search**

---

# Неделя 3 — PhD/Postdoc и AI matching

## День 15 — Academic Mode

Создать отдельный режим:

```text
Jobs | PhD | Postdoc
```

---

## День 16 — академические поля

Для академических позиций добавить:

- [ ] research field
- [ ] supervisor
- [ ] university
- [ ] funding
- [ ] contract duration
- [ ] salary / stipend
- [ ] required degree
- [ ] research topic
- [ ] country
- [ ] application deadline

---

## День 17 — определение PhD/Postdoc

AI должен понимать тип позиции даже без явного названия.

Например:

> Doctoral researcher in remote sensing of forest ecosystems

→ **PhD**

или:

> Postdoctoral researcher in forest monitoring

→ **Postdoc**

---

## День 18 — AI matching

Перейти от простого keyword matching к weighted scoring.

Возможные факторы:

- skills
- education
- experience
- research field
- location
- language
- employment type
- keywords

---

## День 19 — объяснимый match

Вместо:

> Match: 87%

показывать:

### Why this job matches you

- 🌲 Forestry — excellent
- 🛰 Remote sensing — excellent
- GIS — excellent
- 🐍 Python — good
- 🎓 Education — meets requirements

### Potential problems

- ⚠️ German B2 required
- ⚠️ 5 years experience requested
- ⚠️ PhD required

---

## День 20 — карточка вакансии

Сделать полноценную карточку:

```text
GIS Researcher — Forest Monitoring

92% MATCH

🌲 Forestry
🗺 GIS
🛰 Remote sensing
🐍 Python

Potential issue:
German B2 required

[Apply] [Save] [Reject]
```

---

## День 21 — weekly review

- [ ] Проверить matching на нескольких CV
- [ ] Проверить false positives
- [ ] Проверить false negatives
- [ ] Настроить веса
- [ ] Зафиксировать результаты

### Milestone

**HippoJobs v0.5 — AI matching + Academic Mode**

---

# Неделя 4 — продукт, лендинг и финальный release

## День 22 — личный кабинет

Создать основные разделы:

```text
🔍 Search
❤️ Saved
❌ Rejected
🎓 Academic
🔔 Alerts
```

---

## День 23 — уведомления

Добавить базовую систему уведомлений:

- [ ] новые вакансии
- [ ] новые PhD
- [ ] новые Postdoc
- [ ] уведомления по сохранённым поискам

На первом этапе достаточно polling.

---

# Лендинг

## День 24 — Hero

Развить Hero-секцию HippoJobs.

Идея:

> **Finding a job is hard.  
> Being a hippo makes it harder.**

CTA:

**Find my job →**

Вторичная кнопка:

**How it works**

Использовать персонажей HippoJobs и фирменный визуальный стиль.

---

## День 25 — How it works

Секция из трёх шагов:

### 01 — Upload your CV

📄

### 02 — Hippo AI understands you

🧠

### 03 — Find jobs that actually fit

🎯

Показать Беню и других бегемотиков.

---

## День 26 — AI Matching + Academic Search

### AI Matching

Секция:

> **Not just jobs.  
> Jobs that fit YOU.**

Показать настоящую карточку:

**92% Match**

+ Forestry  
+ GIS  
+ Remote sensing  
+ Python

### Academic Search

Отдельная секция:

> **Looking for something more academic?**

Показать:

**PhD · Postdoc · Research**

---

## День 27 — интерактивность

Провести отдельный vibe-coding challenge.

Попросить AI предложить и реализовать:

- [ ] анимации бегемотиков
- [ ] hover effects
- [ ] переходы между секциями
- [ ] animated job cards
- [ ] loading states
- [ ] easter eggs
- [ ] micro-interactions

Особенно интересная идея:

```text
🦛 Benya is searching...

🔎 Checking 4 job boards...

🎓 Looking for academic positions...

🧠 Matching your CV...

✨ 37 jobs found
```

---

## День 28 — связать лендинг и приложение

Лендинг должен стать частью продукта.

- [ ] CTA открывает приложение
- [ ] единый дизайн
- [ ] единая typography
- [ ] единые цвета
- [ ] единые компоненты
- [ ] единый стиль бегемотиков

Цель:

> Landing page и dashboard должны выглядеть как один продукт.

---

## День 29 — полное тестирование

Проверить минимум три сценария:

### CV 1 — профессиональный

Обычный job search.

### CV 2 — GIS / forestry

Проверить:

- GIS
- remote sensing
- forestry
- remote
- international jobs

### CV 3 — академический

Проверить:

- PhD
- Postdoc
- research positions
- funding
- deadlines

Проверить:

- [ ] несколько источников
- [ ] фильтры
- [ ] matching
- [ ] объяснение matching
- [ ] дедупликацию
- [ ] языковые требования
- [ ] remote/hybrid/office
- [ ] сохранённые поиски

---

## День 30 — HippoJobs v1.0

Подготовить финальный release.

### README

В README описать:

- проблему;
- идею;
- архитектуру;
- AI agents;
- tech stack;
- что сделано vibe-coding;
- что AI сделал самостоятельно;
- где принимались архитектурные решения человеком;
- основные сложности;
- дальнейшие планы.

### Демо

Сценарий:

1. Открыть HippoJobs
2. Загрузить CV
3. AI анализирует профиль
4. Выбрать Europe + Remote + English
5. Получить вакансии
6. Переключиться на PhD
7. Получить академические позиции
8. Открыть вакансию
9. Посмотреть AI explanation
10. Сохранить вакансию
11. Сохранить поиск

### Milestone

**HippoJobs v1.0 — AI Career Assistant**

---

# Метрики прогресса

| Показатель | День 1 | День 10 | День 20 | День 30 |
|---|---:|---:|---:|---:|
| Источники вакансий | 1 | 2 | 3–4 | 4+ |
| Типы позиций | 1 | 1 | 3 | 4+ |
| Фильтры | 0 | 5 | 10+ | 10+ |
| AI matching | базовый | базовый | explainable | explainable |
| PhD/Postdoc | ❌ | ❌ | ✓ | ✓ |
| Лендинг | MVP | ✓ | ✓ | polished |
| Автоматизация | ❌ | частично | ✓ | ✓ |
| Тесты | ❌ | базовые | ✓ | ✓ |

---

# Метрика развития vibe-coding

Поскольку это финальный проект именно по **изучению vibe-coding**, важно оценивать не только количество функций.

Каждую неделю фиксировать:

### Что сделал AI

- код;
- рефакторинг;
- UI;
- тесты;
- документацию.

### Что сделала я

- архитектурные решения;
- постановка задач;
- debugging;
- выбор технологий;
- UX;
- проверка результата.

### Чему я научилась

- какие задачи могу отдавать агенту;
- где необходимо понимать код самой;
- какие ошибки AI повторяет;
- как правильно формулировать задачи;
- как разбивать большую фичу на маленькие;
- где AI ускоряет разработку, а где мешает.

---

# Главная идея финального проекта

HippoJobs — это не просто:

> «сайт, который ищет вакансии».

Это демонстрация того, как с помощью vibe-coding можно постепенно построить полноценный AI-продукт:

```text
Idea
 ↓
Prototype
 ↓
Architecture
 ↓
Multi-source scraping
 ↓
Filters
 ↓
Academic search
 ↓
AI matching
 ↓
Explainable AI
 ↓
UX
 ↓
Landing
 ↓
Automation
 ↓
Production
```

И одновременно это реальный инструмент, которым можно пользоваться для собственного поиска работы и PhD.

## Финальная формулировка

> **За 30 дней превратить простой AI-парсер вакансий в полноценного AI career assistant, используя vibe-coding как основной способ разработки.**
