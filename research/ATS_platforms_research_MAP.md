# Карта исследования: легальные источники вакансий из ATS-платформ и job-сайтов по всему миру

> **Статус:** Волна 1 завершена, Волна 2 (частично — доп. ATS агентств)  
> **Приоритетные отрасли:** лесное хозяйство, природоохранная деятельность, экология, научные/исследовательские вакансии  
> **Дата обновления:** 2026-08-21  
> **Исключено:** LinkedIn, Indeed, Loxo (ToS запрещают scraping)

---

## Краткая сводка

### 🟢 Перспективные для интеграции — публичный API (без ключа / self-serve ключ)

| Платформа | Тип | Endpoint | Ключ | Приоритет |
|---|---|---|---|---|
| **Greenhouse** | Корп. ATS | `boards-api.greenhouse.io/v1/boards/{token}/jobs` | 🔓 | УЖЕ ИЗВЕСТНО |
| **Lever** | Корп. ATS | `api.lever.co/v0/postings/{site}` | 🔓 | УЖЕ ИЗВЕСТНО |
| **Ashby** | Корп. ATS | `api.ashbyhq.com/posting/job-board/{token}` | 🔓 | УЖЕ ИЗВЕСТНО |
| **Personio** | Корп. ATS | `jobs.personio.de/xml` (per-company XML) | 🔓 | **HIGH** |
| **Recruitee** | Корп. ATS | `{company}.recruitee.com/api/...` | 🔓 | **HIGH** |
| **Manatal** | Корп. ATS | Public Career Page API (search+filters) | 🔓 | **HIGH** |
| **Workable** | Корп. ATS | `workable.com/spi/v3/accounts/{account}/jobs` | 🔓(?) | Требует верификации |
| **USAJobs** | Gov (США) | developer.usajobs.gov — REST API | 🔑 self-serve | **HIGH** (наука/экология) |
| **Idealist** | Nonprofit/NGO | api-sandbox.idealist.org | 🔑 self-serve | **HIGH** (экология/наука) |
| **Arbetsformedlingen** | Gov (SE) | jobsearch.api.jobtechdev.se | 🔓 | УЖЕ ИНТЕГРИРОВАНО |

### 🟡 Требуют проверки / решения человеком

| Платформа | Статус | Ключевой вопрос |
|---|---|---|
| **Crelate** | 🟡 | ToS динамический (Termly) — проверить вручную |
| **JobAdder** | 🟡 | robots.txt 403. Партнёрский API. ToS? |
| **RecruiterFlow** | 🟡 | API есть, но ключи не self-serve (per-customer) |
| **Vincere** | 🟡 | Open API outbound. ToS не проверен |
| **Zoho Recruit** | 🟡 | API per-account. Публичных страниц много |
| **Climatebase** | 🟡 | ToS частично проверен |
| **Euraxess** | 🟡 | EU gov. Reverse-eng. API на GitHub |
| **JazzHR** | 🟡 | Неофициальный public endpoint |
| **Pracuj.pl** | 🟡 | Крупнейший PL. ToS? |
| **Naukri** | 🟡 | Крупнейший IN. ToS — критически важно |
| **Seek** | 🟡 | API по одобрению. ToS? |
| **Catho** | 🟡 | Крупнейший BR. ToS? |
| **Computrabajo** | 🟡 | LATAM 20+ стран. ToS? |
| **Jobvite** | 🟡 | Scraper'ы есть. ToS? |
| **iCIMS** | 🟡 | Партнёрский API. Публичные career pages |
| **SmartRecruiters** | 🟡 | Partner API (job board vendors) |
| **HigherEdJobs** | 🟡 | Академические. ToS? |
| **CJS UK** | 🟡 | Countryside/conservation. ToS? |
| **Science Careers** | 🟡 | Научные (AAAS). ToS? |
| **Recruitly** | 🟡 | robots.txt пустой. API/ToS неизвестны |
| **Firefish** | 🟡 | robots.txt: /search заблокирован, вакансии нет. API неизвестен |
| **Eploy** | 🟡 | Per-account API (Vacancies API). Public sector UK |
| **JobDiva** | 🟡 | Per-account. ToS есть. Публичного API нет |
| **Ceipal** | 🟡 | Per-account API (email+password+api_key). Нет public endpoint |
| **Homerun** | 🟡 | API требует аутентификации (per-account). No public endpoint |
| **TalentLyft** | 🟡 | Partner API (job board vendors). 403 на robots.txt |
| **Oleeo** | 🟡 | robots.txt пустой. API/ToS неизвестны |
| **JobScore** | 🟡 | Partner API (partners@jobscore.com). Token auth |
| **Pinpoint** | 🟡 | Нет собственного public API. Доступен через агрегаторы (JobsPipe) |
| **Occupop** | 🟡 | 403 на robots.txt. API/ToS неизвестны |
| **Recruitive** | 🟡 | Нет robots.txt. API/ToS неизвестны |
| **Bond International** | 🟡 | Слился с eRecruit (2017). Нет данных |

### 🔴 Исключены (явный запрет)

| Платформа | Причина |
|---|---|
| **Bullhorn** | API Fair Use: «No Scraping Data». Партнёрский API |
| **CATS** | ToS: «crawls, scrapes, or spiders». robots.txt: Disallow / |
| **AkkenCloud** | robots.txt: `Disallow /` (полная блокировка, 7 записей) |
| **eBoss** | robots.txt: `Disallow /` (полная блокировка) |
| **Conservation Job Board** | ToS: «no spiders, scrapers, or any type of bot» |
| **Bayt** | ToS: «detect bulk extraction, scraping, automated harvesting» |
| **BambooHR** | Нет публичного API для вакансий |
| **Breezy HR** | Нет публичного API для вакансий |
| **Teamtailor** | API требует secret key / partner only |
| **LinkedIn / Indeed / Loxo** | ToS запрещают scraping (исключены ранее) |

---

## Категория 1 — ATS/CRM-платформы для рекрутинговых агентств

### 1.1 Проверенные (Волна 1)

| # | Платформа | Домен | Статус | Доступ | Ключ | URL паттерн | Примечания |
|---|---|---|---|---|---|---|---|
| 1.1.1 | **Bullhorn** | bullhorn.com | 🔴 ЗАПРЕТ | — | — | — | Fair Use: «No Scraping Data». Партнёрский API. |
| 1.1.2 | **Crelate** | crelate.com | 🟡 НЕВНО | HTML | — | — | robots.txt: /wp-admin/. ToS динамический (Termly). API: internal only. |
| 1.1.3 | **JobAdder** | jobadder.com | 🟡 НЕВНО | HTML | — | jobs.jobadder.com/{slug} | robots.txt: 403. API per-account OAuth. |
| 1.1.4 | **RecruiterFlow** | recruiterflow.com | 🟡 НЕВНО | API | 🔑 per-customer | — | API есть, ключи не self-serve. |
| 1.1.5 | **Vincere** | vincere.io | 🟡 НЕВНО | HTML | — | — | robots.txt: /app_data, /app_plugins/. Open API outbound. |
| 1.1.6 | **Zoho Recruit** | zoho.com/recruit | 🟡 НЕВНО | API | 🔑 per-account | — | API v2 per-account. Публичные страницы есть. |
| 1.1.7 | **CATS** | catsone.com | 🔴 ЗАПРЕТ | — | — | — | ToS: «crawls, scrapes, or spiders». Disallow /. |

### 1.2 Проверенные (Волна 2 — частично)

| # | Платформа | Домен | Статус | Доступ | Ключ | robots.txt | Примечания |
|---|---|---|---|---|---|---|---|
| 1.2.1 | **Recruitly** | recruitly.io | 🟡 НЕВНО | HTML? | — | 200: пустой | Нет API данных. robots.txt полностью открыт. |
| 1.2.2 | **Firefish** | firefishsoftware.com | 🟡 НЕВНО | HTML? | — | 200: /search + /features забл. | API неизвестен. Вакансии не заблокированы. |
| 1.2.3 | **Eploy** | eploy.com | 🟡 НЕВНО | API | 🔑 per-account | 200: /cmsctx/ | Vacancies API для клиентов. Public sector UK (NHS). |
| 1.2.4 | **JobDiva** | jobdiva.com | 🟡 НЕВНО | — | — | 200: /sample-*, preview | ToS есть (jobdiva.com/terms-of-use). Public API не найден. |
| 1.2.5 | **Ceipal** | ceipal.com | 🟡 НЕВНО | API | 🔑 per-account | 200: пустой | Per-account (email+password+api_key → Bearer). Нет public endpoint. |
| 1.2.6 | **AkkenCloud** | akkencloud.com | 🔴 ЗАПРЕТ | — | — | 200: Disallow / (×7) | Полная блокировка в robots.txt. |
| 1.2.7 | **eBoss** | ebossonline.com | 🔴 ЗАПРЕТ | — | — | 200: Disallow / | Полная блокировка в robots.txt. |
| 1.2.8 | **TalentLyft** | talentlyft.com | 🟡 НЕВНО | API | 🔑 partner | 403 | Partner API для job board vendors (developers.talentlyft.com). |
| 1.2.9 | **Homerun** | homerun.co | 🟡 НЕВНО | API | 🔑 per-account | 200: /cdn-cgi/, /llms.txt | API (developers.homerun.co): «Authentication. All...» — требуется авторизация. |
| 1.2.10 | **Oleeo** | oleeo.com | 🟡 НЕВНО | HTML? | — | 200: пустой | API/ToS неизвестны. robots.txt полностью открыт. |
| 1.2.11 | **JobScore** | jobscore.com | 🟡 НЕВНО | API | 🔑 partner | 200: пустой | Partner API (developers.jobscore.com). Token auth. partners@jobscore.com. |
| 1.2.12 | **Pinpoint** | pinpointhq.com | 🟡 НЕВНО | HTML | — | 404 | Нет собственного public API. Доступен через агрегаторы (JobsPipe, fantastic.jobs). |
| 1.2.13 | **Occupop** | occupop.com | 🟡 НЕВНО | — | — | 403 | API/ToS неизвестны. 403 на robots.txt. |
| 1.2.14 | **Recruitive** | recruitive.com | 🟡 НЕВНО | — | — | 404 | API/ToS неизвестны. Нет robots.txt. |
| 1.2.15 | **Bond International** | hr.com | 🟡 НЕВНО | — | — | — | Слился с eRecruit (2017). Нет данных об API/ToS. |

### 1.3 Непроверенные (⬜ — Волна 2 или 3)

Voyager Infinity · TargetRecruit · RecruiterPM · Folk · Lattice · Recruitezy · Teamed

---

## Категория 2 — Национальные/региональные job-борды

### 2.1 Проверенные (Волна 1)

| # | Сайт | Страна | Статус | Доступ | Ключ | Примечания |
|---|---|---|---|---|---|---|---|
| 2.1 | **USAJobs** | США | 🟢 API | API | 🔑 self-serve | **Gov API** (developer.usajobs.gov). USFS, EPA, NPS, USGS. **HIGH** |
| 2.2 | **Arbetsformedlingen** | Швеция | 🟢 API | API | 🔓 | **Open data** (jobsearch.api.jobtechdev.se). УЖЕ ИНТЕГРИРОВАНО. |
| 2.3 | **StepStone** | DACH | 🟡 | Partner API / HTML | 🔑 | Pull feed API (api.stepstone.com). Scraper'ы на Apify. ToS? |
| 2.4 | **Jobindex** | Дания | 🟡 | HTML | — | Крупнейший DK. Scraper'ы на Apify. ToS? |
| 2.5 | **Pracuj.pl** | Польша | 🟡 | HTML | — | Крупнейший PL. Scraper'ы на Apify. ToS? |
| 2.6 | **Seek** | Австралия | 🟡 | API(по одобр.) / HTML | 🔑 | developer.seek.com: «requires approval». Владеет JobStreet. |
| 2.7 | **JobStreet** | SEA | 🟡 | Partner API / HTML | 🔑 | SEEK Group. ToS? |
| 2.8 | **Naukri** | Индия | 🟡 | HTML | — | Крупнейший IN. ToS критически важно проверить. |
| 2.9 | **Computrabajo** | LATAM | 🟡 | HTML / неофиц.API | — | 20+ стран. iapi.computrabajo.com (неофиц.). ToS? |
| 2.10 | **Catho** | Бразилия | 🟡 | HTML | — | Крупнейший BR. ToS? |
| 2.11 | **Bayt** | MENA | 🔴 ЗАПРЕТ | — | — | ToS: «detect bulk extraction, scraping, automated harvesting» |
| 2.12 | **Wantedly** | Япония | 🟡 | Widget API | — | Open API = widget (не job feed). Scraping ToS? |
| 2.13 | **Work.ua** | Украина | 🟡 | HTML | — | Крупнейший UA. ToS? |
| 2.14 | **SuperJob** | Россия | 🟡 | API(?) / HTML | — | API в Реестре ПО (№11081). Public? ToS? |
| 2.15 | **Careers24** | ЮАР | 🟡 | HTML | — | Крупнейший ZA. ToS? |
| 2.16 | **EURES** | EU | 🟡 | API(reverse)/HTML | — | EU gov. Reverse-eng. API на GitHub. |

### 2.2 Непроверенные (⬜ — Волна 2)

**Европа:**

| # | Сайт | Страна | Примечания |
|---|---|---|---|---|
| 2.2.1 | **Finn.no** | Норвегия | ⬜ Крупнейший NO. Gov-backed? |
| 2.2.2 | **Duunitori** | Финляндия | ⬜ Крупнейший FI. |
| 2.2.3 | **France Travail** | Франция | ⬜ Gov (ex-Pôle Emploi). API? |
| 2.2.4 | **InfoJobs** | Испания/Италия | ⬜ Крупнейший ES. |
| 2.2.5 | **Profesia** | Словакия/Чехия | ⬜ Крупнейший SK. |
| 2.2.6 | **Jobs.cz** | Чехия | ⬜ Крупнейший CZ. |
| 2.2.7 | **CV.ee** | Эстония | ⬜ Крупнейший EE. |
| 2.2.8 | **CV.lv** | Латвия | ⬜ Крупнейший LV. |
| 2.2.9 | **CWJobs** | UK | ⬜ IT-специализированный. |
| 2.2.10 | **CV-Library** | UK | ⬜ Крупнейший независимый UK. |
| 2.2.11 | **Totaljobs** | UK | ⬜ Крупнейший UK. |
| 2.2.12 | **Reed** | UK | ⬜ Крупнейший рекрутинг UK. |
| 2.2.13 | **Xing** | DACH | ⬜ Профессиональная сеть. |
| 2.2.14 | **Kimeta** | Германия | ⬜ Мета-поисковик DE. |
| 2.2.15 | **Jobs.bg** | Болгария | ⬜ Крупнейший BG. |
| 2.2.16 | **Profession.hu** | Венгрия | ⬜ Крупнейший HU. |
| 2.2.17 | **Hays** | UK/Global | ⬜ Крупное рекрут. агентство. |

**Азия:**

| # | Сайт | Страна | Примечания |
|---|---|---|---|---|
| 2.2.18 | **51job** | Китай | ⬜ Крупнейший CN. |
| 2.2.19 | **Zhaopin** | Китай | ⬜ Крупнейший CN. |
| 2.2.20 | **Boss Zhipin** | Китай | ⬜ Быстрорастущий CN. |
| 2.2.21 | **104 HR** | Тайвань | ⬜ Крупнейший TW. |
| 2.2.22 | **1111** | Тайвань | ⬜ Крупнейший TW. |
| 2.2.23 | **CakeResume** | Тайвань | ⬜ Популярный TW. |
| 2.2.24 | **Glints** | SEA | ⬜ SEA стартап. |
| 2.2.25 | **Kalibrr** | Филиппины | ⬜ Растущий PH. |
| 2.2.26 | **Saramin** | Ю. Корея | ⬜ Крупнейший KR. |
| 2.2.27 | **BDJobs** | Бангладеш | ⬜ Крупнейший BD. |

**Латинская Америка, Африка, Океания:**

| # | Сайт | Страна | Примечания |
|---|---|---|---|---|
| 2.2.28 | **OCC Mundial** | Мексика | ⬜ Крупнейший MX. |
| 2.2.29 | **Laborum** | Перу/Чили | ⬜ Крупнейший PE. |
| 2.2.30 | **Bumeran** | LATAM | ⬜ Мультистрановый. |
| 2.2.31 | **Elempleo** | Колумбия/LATAM | ⬜ Крупнейший CO. |
| 2.2.32 | **Tanqeeb** | MENA | ⬜ Арабский мир. |
| 2.2.33 | **Dubizzle** | UAE | ⬜ Крупнейший AE. |
| 2.2.34 | **Jobberman** | Нигерия/KE/UG | ⬜ Крупнейший NG. |
| 2.2.35 | **BrighterMonday** | Кения/UG/TZ | ⬜ Крупнейший KE. |
| 2.2.36 | **PNet** | ЮАР | ⬜ Крупнейший ZA (с Careers24). |
| 2.2.37 | **JobVine** | ЮАР | ⬜ ZA. |
| 2.2.38 | **Trade Me** | Новая Зеландия | ⬜ Крупнейший NZ. |
| 2.2.39 | **Jora** | AU/Global | ⬜ Мультистрановый агрегатор. |

**США/UK/Global:**

| # | Сайт | Страна | Примечания |
|---|---|---|---|---|
| 2.2.40 | **ZipRecruiter** | США | ⬜ Крупнейший US. ToS: вероятно запрет. |
| 2.2.41 | **SimplyHired** | США/Global | ⬜ Агрегатор. ToS? |
| 2.2.42 | **Monster** | США/Global | ⬜ Легендарный. ToS: вероятно запрет. |
| 2.2.43 | **CareerBuilder** | США | ⬜ Крупнейший US. ToS? |
| 2.2.44 | **Wellfound (AngelList)** | США/Global | ⬜ Стартапы. |
| 2.2.45 | **BuiltIn** | США | ⬜ Tech-компании. |
| 2.2.46 | **Dice** | США | ⬜ IT-специализированный. |
| 2.2.47 | **GovernmentJobs** | США | ⬜ Gov (от Korn Ferry). |
| 2.2.48 | **Rabota.ru** | Россия | ⬜ Крупнейший RU (с HeadHunter). |
| 2.2.49 | **Zarplata.ru** | Россия | ⬜ Крупнейший RU. |
| 2.2.50 | **Djinni** | Украина | ⬜ IT-специализированный UA. |
| 2.2.51 | **Jobs.tut.by** | Беларусь | ⬜ Крупнейший BY. |
| 2.2.52 | **HH.kz** | Казахстан | ⬜ HeadHunter KZ. |
| 2.2.53 | **Job.kz** | Казахстан | ⬜ Крупнейший KZ. |

---

## Категория 3 — Корпоративные ATS с публичным / потенциальным job-board API

| # | Платформа | Статус | Доступ | Ключ | Регистрация | Регион | Примечания |
|---|---|---|---|---|---|---|---|
| 3.1 | **Greenhouse** | 🟢 API | API | 🔓 | Self-serve | Global | `boards-api.greenhouse.io/v1/boards/{token}/jobs` — УЖЕ ИЗВЕСТНО |
| 3.2 | **Lever** | 🟢 API | API | 🔓 | Self-serve | Global | `api.lever.co/v0/postings/{site}` — УЖЕ ИЗВЕСТНО |
| 3.3 | **Ashby** | 🟢 API | API | 🔓 | Self-serve | Global | `api.ashbyhq.com/posting/job-board/{token}` — УЖЕ ИЗВЕСТНО |
| 3.4 | **Workable** | 🟢 API(?) | API | 🔓(?) | Self-serve | Global | `workable.com/spi/v3/accounts/{account}/jobs`. Требует верификации. |
| 3.5 | **Personio** | 🟢 API | API | 🔓 | Self-serve | EU (DACH) | Публичный XML feed. **HIGH PRIORITY** |
| 3.6 | **Recruitee** | 🟢 API | API | 🔓 | Self-serve | Global | «This API does not require authorization». |
| 3.7 | **Manatal** | 🟢 API | API | 🔓 | Self-serve | SEA | Public Career Page API. |
| 3.8 | **SmartRecruiters** | 🟡 НЕВНО | Partner API | 🔑 | Партнёрская | Global | «For job board vendors». |
| 3.9 | **iCIMS** | 🟡 НЕВНО | HTML | — | Партнёрская | Global | Job Portal API «for vendors». |
| 3.10 | **Jobvite** | 🟡 НЕВНО | HTML | — | — | Global | Scraper'ы (Apify). ToS не проверен. |
| 3.11 | **JazzHR** | 🟡 НЕВНО | HTML/API? | — | Партнёрская? | Global | Apify: «no API keys, no login» (неофиц.). |
| 3.12 | **Pinpoint** | 🟡 НЕВНО | HTML | — | — | Global | Нет собственного public API. Через агрегаторы. |
| 3.13 | **Taleo** | ⬜ | — | — | — | Global | Legacy enterprise (Oracle). Не проверен. |
| 3.14 | **Workday** | ⬜ | — | — | — | Global | Крупнейший enterprise. Не проверен. |
| 3.15 | **SAP SF** | ⬜ | — | — | — | Global | Enterprise. Не проверен. |
| 3.16 | **Freshteam** | ⬜ | — | — | — | Global | Zoho ecosystem. Не проверен. |
| 3.17 | **HiBob** | ⬜ | — | — | — | Global | Mid-market HR. Не проверен. |
| 3.18 | **Occupop** | 🟡 НЕВНО | — | — | — | EU | 403 на robots.txt. |
| 3.19 | **Oracle HCM** | ⬜ | — | — | — | Global | Enterprise. Не проверен. |
| 3.20 | **BambooHR** | 🔴 | — | — | — | Global | «Does not have a public API to retrieve jobs». |
| 3.21 | **Breezy HR** | 🔴 | — | — | — | Global | «Does not have a public API to retrieve jobs». |
| 3.22 | **Teamtailor** | 🔴 | — | — | Партнёрская | EU | Secret key / partner only. |

---

## Категория 4 — Отраслевые/нишевые источники (приоритет: экология, наука, лесное хозяйство)

| # | Сайт | Регион | Статус | Доступ | Ключ | Примечания |
|---|---|---|---|---|---|---|
| 4.1 | **Conservation Job Board** | США/Global | 🔴 ЗАПРЕТ | — | — | ToS: «no spiders, scrapers, or any type of bot» |
| 4.2 | **Idealist** | США/Global | 🟢 API | API | 🔑 self-serve | Nonprofit/NGO/экология. **HIGH** |
| 4.3 | **USAJobs (Natural Resources)** | США | 🟢 API | API | 🔑 self-serve | USFS, NPS, EPA, USGS. **HIGH** |
| 4.4 | **Climatebase** | Global | 🟡 | HTML | — | Климат/sustainability. ToS частично. |
| 4.5 | **Euraxess** | EU | 🟡 | API(reverse)/HTML | — | 43+ стран, исследоват. вакансии. GitHub OpenAPI. |
| 4.6 | **Science Careers (AAAS)** | США/Global | 🟡 | HTML | — | Научные (Springer Nature?). ToS? |
| 4.7 | **HigherEdJobs** | США | 🟡 | HTML | — | Академические (forestry, env. science). |
| 4.8 | **CJS UK** | UK | 🟡 | HTML | — | Countryside/conservation. ToS? **HIGH** |
| 4.9 | **EcoJobs** | США | ⬜ | — | — | Экология/природоохранные. **HIGH** |
| 4.10 | **ForestryJobs** | США/Канада | ⬜ | — | — | Лесная отрасль. **HIGH** |
| 4.11 | **ECO Canada** | Канада | ⬜ | — | — | Экология в Канаде. **HIGH** |
| 4.12 | **EnvironmentalJobs AU** | Австралия | ⬜ | — | — | Экология AU. ToS существует. **HIGH** |
| 4.13 | **GreenJobs** | США/Global | ⬜ | — | — | 'Зелёные' вакансии. |
| 4.14 | **UN Jobs** | Global | 🟡 | HTML | — | Агрегатор ООН (60+ источников). |
| 4.15 | **FAO Jobs** | Global | ⬜ | — | — | ООН: лес/сельское хозяйство. **HIGH** |
| 4.16 | **Nature Careers** | Global | ⬜ | — | — | Научные (Springer Nature). **HIGH** |
| 4.17 | **IUCN Jobs** | Global | ⬜ | — | — | Охрана природы. |
| 4.18 | **WWF Jobs** | Global | ⬜ | — | — | Дикая природа. |
| 4.19 | **UNDP Jobs** | Global | ⬜ | — | — | Развитие/экология ООН. |
| 4.20 | **EcoEmploy** | США | ⬜ | — | — | Экология/природоохранные. |
| 4.21 | **Tree-Nation** | Global | ⬜ | — | — | Лесовосстановление (возможно вакансии). |
| 4.22 | **ResearchGate** | Global | ⬜ | — | — | Научная сеть (вакансии?). |
| 4.23 | **AcademicKeys** | США/Global | ⬜ | — | — | Академические/научные. |
| 4.24 | **ScholarlyHires** | США | ⬜ | — | — | Научные/исследовательские. |
| 4.25 | **TimberJobs** | США | ⬜ | — | — | Лесная отрасль. **HIGH** |
| 4.26 | **AgriHiring** | США | ⬜ | — | — | Сельское хозяйство. |
| 4.27 | **Terra.do** | Global | ⬜ | — | — | Климат/sustainability. |
| 4.28 | **Sustainability Jobs** | Global | ⬜ | — | — | 'Зелёные' вакансии. |
| 4.29 | **Environmentjob.co.uk** | UK | ⬜ | — | — | Экология UK. |
| 4.30 | **GreenBiz** | США/Global | ⬜ | — | — | Sustainability бизнес. |
| 4.31 | **EuroScienceJobs** | EU | ⬜ | — | — | Научные EU. |
| 4.32 | **DFG Jobs** | Германия | ⬜ | — | — | Исследовательские (DFG). |
| 4.33 | **EthicalJobs** | Австралия | ⬜ | — | — | Некоммерческие/экология AU. |

---

## Исключённые платформы

| Платформа | Причина |
|---|---|
| LinkedIn | ToS запрещает scraping |
| Indeed | ToS запрещает scraping |
| Loxo | ToS: robots, spiders |
| Bullhorn | Fair Use: «No Scraping Data». Партнёрский API |
| CATS | ToS: «crawls, scrapes, or spiders». robots.txt: Disallow / |
| AkkenCloud | robots.txt: Disallow / (полная блокировка) |
| eBoss | robots.txt: Disallow / (полная блокировка) |
| Conservation Job Board | ToS: «no spiders, scrapers, or any type of bot» |
| Bayt | ToS: «detect bulk extraction, scraping, automated harvesting» |
| BambooHR | Нет публичного API для вакансий |
| Breezy HR | Нет публичного API для вакансий |
| Teamtailor | API: secret key / partner only |

---

## Статистика

| Категория | Всего | 🟢 | 🟡 | 🔴 | ⬜ |
|---|---|---|---|---|---|---|
| Кат. 1: ATS агентств | 35 | 0 | 22 | 4 | 9 |
| Кат. 2: Job-борды | 69 | 2 | 15 | 1 | 51 |
| Кат. 3: Корп. ATS | 22 | 7 | 5 | 3 | 7 |
| Кат. 4: Нишевые | 33 | 3 | 8 | 1 | 21 |
| **ИТОГО** | **159** | **12** | **50** | **9** | **88** |

---

## Методология

Для каждой платформы проверялось:
1. **robots.txt** — наличие `Disallow /` или блокировок вакансий
2. **ToS / Acceptable Use Policy** — поиск формулировок: scraping, automated access, robots, spiders, crawling
3. **API-документация** — наличие public endpoint vs per-account/partner API
4. **Агрегаторные статьи** — TheirStack, Cavuno, fantastic.jobs, JobsPipe, OpenPostings (GitHub)
5. **Apify/другие scraper'ы** — наличие существующих scraper'ов как индикатор

### Ключевые источники информации
- [TheirStack: 13 ATS Platforms with Public Job Posting APIs](https://theirstack.com/en/blog/13-ats-platforms-with-public-job-posting-api)
- [Cavuno: ATS Platforms with Public Job Posting APIs](https://cavuno.com/blog/ats-platforms-public-job-posting-apis)
- [fantastic.jobs: ATS with API](https://fantastic.jobs/article/ats-with-api)
- [JobsPipe: Free Jobs API](https://jobspipe.dev/free-jobs-api)
- [OpenPostings (GitHub): ATS Job Posting Extraction Methods](https://github.com/Masterjx9/OpenPostings/discussions/16)

---

*Волна 2 (продолжение): оставшиеся job-борды по регионам (Европа, Азия, LATAM, Африка, Океания, США/UK), корпоративные ATS (Workday, Taleo, SAP SF, Freshteam, HiBob, Oracle HCM), нишевые источники (экология, наука, лесное хозяйство).*