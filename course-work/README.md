# Име на проекта
Система за управление на графика на университета.

## Използвани технологии

- **Backend:** ASP.NET Core (.NET 9)
- **База данни:** PostgreSQL
- **Frontend:** React

## Структура на проекта

```
├── backend/     <- ASP.NET API
├── frontend/    <- React приложение
├── database/    <- дъмп на базата данни (bookingsSystemDB.dump)
└── README.md
```

## Необходим софтуер

Преди да стартирате проекта, трябва да са инсталирани:

- [.NET SDK 9](https://dotnet.microsoft.com/download)
- [Node.js 18+](https://nodejs.org/)
- [PostgreSQL](https://www.postgresql.org/download/) (версия същата или по-нова от тази, с която е създаден дъмпът)
- (по избор) EF Core инструменти: `dotnet tool install --global dotnet-ef`

## 1. Настройка на базата данни

Базата е предоставена като дъмп файл `database/bookingsSystemDB.dump` (формат custom, създаден с `pg_dump -F c`). Той се зарежда с `pg_restore`.

1. Създайте празна база данни. Името е с главни букви, затова се използва `createdb`, който го запазва точно както е зададено:

   ```bash
   createdb -U postgres bookingsSystemDB
   ```

   Ако ползвате `psql`, името трябва да е в кавички, иначе Postgres го превръща в малки букви:

   ```sql
   CREATE DATABASE "bookingsSystemDB";
   ```

   > На Linux, ако получите грешка за парола, използвайте системния акаунт:
   > `sudo -u postgres createdb bookingsSystemDB`

2. Заредете структурата и данните от дъмпа:

   ```bash
   pg_restore -U postgres -h localhost -d bookingsSystemDB database/bookingsSystemDB.dump
   ```

   На Linux, ако паролата не работи:

   ```bash
   sudo -u postgres pg_restore -d bookingsSystemDB database/bookingsSystemDB.dump
   ```

   > Ако `postgres` няма достъп до файла (напр. лежи в `Desktop`), първо го копирайте в `/tmp`:
   > `cp database/bookingsSystemDB.dump /tmp/` и подайте `/tmp/bookingsSystemDB.dump`.

   **Бележки:**
   - Предупрежденията от типа `role "..." does not exist` не са фатални. Ако искате да ги избегнете, добавете флаг `--no-owner`.
   - Ако искате да презапишете вече съществуваща база, добавете `--clean --if-exists`.
   - Проверка, че всичко е заредено:
     ```bash
     psql -U postgres -d bookingsSystemDB -c "\dt"
     ```

   > Ако проектът използва Entity Framework миграции, вместо дъмпа можете да създадете структурата така (без данните):
   >
   > ```bash
   > cd backend
   > dotnet ef database update
   > ```

3. Задайте данните за връзка с базата в `backend/appsettings.json`. Портът на PostgreSQL по подразбиране е **5432** (не бъркайте с порта на API-то):

   ```json
   "ConnectionStrings": {
     "DefaultConnection": "Host=localhost;Port=5432;Database=bookingsSystemDB;Username=postgres;Password=ВАШАТА_ПАРОЛА"
   }
   ```

   Заменете `ВАШАТА_ПАРОЛА` с паролата на вашия PostgreSQL потребител.

   Ако не знаете или не сте задавали парола за `postgres`, можете да я зададете:

   ```bash
   sudo -u postgres psql -c "ALTER USER postgres PASSWORD 'нова_парола';"
   ```

## 2. Стартиране на backend

```bash
cd backend
dotnet restore
dotnet run
```

API-то ще работи на `https://localhost:5227` (точният адрес се вижда в конзолата след стартиране).

## 3. Стартиране на frontend

В нов терминал:

```bash
cd frontend
npm install
npm start
```

Приложението ще се отвори на `http://localhost:5173`.

> Ако проектът е направен с Vite, използвайте `npm run dev` вместо `npm start`.

## Тестови потребители

| Потребител | Парола   | Роля          |
|------------|----------|---------------|
| Plamen     | qwewqe664| Администратор |
| Kiro       | 123456   | Преподавател  |

(Попълнете или изтрийте тази секция според проекта.)

## Често срещани проблеми

- **`password authentication failed`:** паролата в `appsettings.json` или в командата не е вярна. Вижте как да я смените в стъпка 1.3.
- **`database "bookingsSystemDB" does not exist`:** не е изпълнена стъпка 1.1, или името е написано без правилните главни букви.
- **`pg_restore: error: unsupported version in file header`:** инсталираният PostgreSQL е по-стар от този, с който е направен дъмпът. Инсталирайте същата или по-нова версия.
- **Грешка при връзка с базата:** проверете дали PostgreSQL е стартиран (`sudo systemctl status postgresql` на Linux) и дали портът е правилен.
- **Frontend не достига до API-то:** проверете дали адресът на backend в React кода (или във `.env` файла) съвпада с този, на който работи backend.
- **Порт, който вече се използва:** променете порта в настройките на проекта или спрете програмата, която го заема.

## Автор

Пламен Станимиров Сидеров - 2401261015
