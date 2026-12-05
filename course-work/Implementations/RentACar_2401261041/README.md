# RentACar – система за автомобили под наем

| | |
|---|---|
| **Факултетен номер** | 2401261041 |
| **Студент** | Денис Неделчев |
| **Проект** | RentACar – система за автомобили под наем |
| **Технологии** | ASP.NET Core MVC (.NET 10), C#, Entity Framework Core, MS SQL Server, ASP.NET Identity, Bootstrap 5, JavaScript, xUnit |

## Описание

RentACar е уеб приложение за фирма за коли под наем. Администраторите управляват категориите, автомобилите (със снимки), клиентите и резервациите. Регистрираните потребители сами резервират коли онлайн, а администратор потвърждава или отказва заявките. Цената на резервацията се изчислява автоматично според дните, цената на ден и отстъпката на клиента. Системата не позволява една кола да бъде резервирана два пъти за едни и същи дати. В сайта има и AI чат асистент, който препоръчва подходящи коли от реалния автопарк.

---

## Бързо стартиране

> Подробни инструкции за Windows и macOS/Linux има в раздел [Инсталация и стартиране](#инсталация-и-стартиране).

1. Инсталирайте [.NET 10 SDK](https://dotnet.microsoft.com/download) и MS SQL Server (LocalDB на Windows или Docker на macOS/Linux).
2. Проверете връзката към базата в `RentACar.Web/appsettings.json`.
3. Стартирайте:
   ```bash
   cd RentACar.Web
   dotnet run
   ```
4. Отворете **http://localhost:5080** и влезте с демо профил:

| Роля | Имейл | Парола |
|---|---|---|
| Администратор (Ниво 2) | admin@rentacar.bg | Admin123! |
| Потребител (Ниво 1, с готов клиентски профил) | user@rentacar.bg | User123! |

При първото стартиране базата `RentACarDb`, всички таблици, ролите, демо профилите и примерните данни **се създават автоматично**. Не е нужно да се пускат миграции на ръка.

---

## Изисквания към заданието и как са изпълнени

### База данни – 4 свързани таблици

| Таблица | Колони (типове) | Задължителни полета | Връзки |
|---|---|---|---|
| **Categories** | Id, Name (nvarchar 50), Description (nvarchar 500), SeatsCount (int), DepositAmount (decimal), IsActive (bit), CreatedOn (datetime) | Name | 1 → много Cars |
| **Cars** | Id, Brand (50), Model (50), Year (int), PricePerDay (decimal), Mileage (bigint/long), FuelType (20), IsAvailable (bit), RegistrationDate (datetime), ImagePath (260), CategoryId (FK) | Brand, Model, PricePerDay, FuelType | много → 1 Category, 1 → много Reservations |
| **Customers** | Id, FirstName (50), LastName (50), Email (100, уникален), Phone (20), BirthDate (datetime), DrivingExperienceYears (int), DiscountPercent (float/double), IsVip (bit), UserId (FK към AspNetUsers) | FirstName, LastName, Email | 1 → много Reservations |
| **Reservations** | Id, StartDate (datetime), EndDate (datetime), TotalPrice (decimal), Status (20), Notes (500), CreatedOn (datetime), CarId (FK), CustomerId (FK) | StartDate, EndDate, Status | много → 1 Car, много → 1 Customer |

- Всяка таблица има поне 6 колони, поне 4 различни типа данни и поне 1 задължително поле.
- Всяка текстова колона има максимална дължина.
- Ограниченията са зададени с атрибути в моделите (`[Required]`, `[StringLength]`, `[Range]`). Затова **важат едновременно в базата и във формите**: в браузъра (jQuery Validation + `maxlength`) и на сървъра (`ModelState`).
- Изтриването е защитено: не може да се изтрие категория, в която има коли, нито кола или клиент с резервации.

### CRUD, търсене, сортиране, страниране

Всяка таблица има изгледи **Index / Details / Create / Edit / Delete**. Всеки списък (Read) поддържа търсене по 2 критерия, сортиране по колони (▲/▼) и страниране:

| Изглед | Критерий 1 | Критерий 2 | Сортиране по |
|---|---|---|---|
| Автомобили | марка/модел | категория | марка, година, цена, пробег |
| Категории | име | мин. брой места | име, места, депозит, дата |
| Клиенти | име/фамилия | имейл | име, имейл, дата на раждане, стаж, отстъпка |
| Резервации | клиент/автомобил | статус | клиент, начало, край, цена, дата на създаване |
| Моите резервации | марка/модел | статус | начало, цена, дата на подаване |
| Права на потребители | имейл | роля | имейл |

### Защита и нива на достъп (ASP.NET Identity – имейл и парола)

| Ниво | Роля | Права |
|---|---|---|
| 0 | Гост (не е влязъл) | Само преглед на списъци и детайли (Read) |
| 1 | Потребител (`User`) | + търсене, сортиране, страниране; онлайн резервации и „Моите резервации“; AI асистент |
| 2 | Администратор (`Admin`) | + създаване, редакция, изтриване, одобряване на резервации и страницата **„Права на потребители“** (`/Admin/Users`) за смяна на роли и изтриване на потребители |

- Всеки нов регистриран потребител получава роля `User`.
- Паролите се пазят хеширани.
- Всички форми са защитени с anti-forgery token.
- Администраторските действия са защитени с `[Authorize(Roles = "Admin")]`.

---

## Допълнителни функционалности (бонус)

1. **Качване на снимки** на автомобилите (.jpg/.png/.webp, до 5 MB).
2. **Онлайн резервации от клиентите** с одобрение от администратор:
   - Клиентът попълва веднъж профила си.
   - От страницата на кола натиска **„Резервирай“**, избира дати и вижда цената и заетите периоди.
   - Заявката е „Чакаща“, докато администраторът не я **потвърди** или **откаже** от бутона „Чакащи одобрение“.
   - Клиентът следи заявките си в **„Моите резервации“** и може да отмени бъдеща резервация.
3. **Автоматично изчисляване на цената** на сървъра, плюс прогнозна цена в браузъра (JavaScript).
4. **Проверка за заетост:** кола не може да се резервира за застъпващи се дати, за дати в миналото или за повече от 30 дни.
5. **AI чат асистент** (бутон 💬, за влезли потребители):
   - Клиентът пише свободно, напр. *„кола за 5 души за планината до 60 € на ден“*.
   - Асистентът препоръчва коли **от реалната база данни** с линкове към тях, изчислява ориентировъчна цена и предлага алтернатива, ако колата е заета.
   - Поддържа **Groq** (безплатен) и **Claude API** (Anthropic).
6. **Unit тестове** (xUnit) за бизнес правилата: цена, отстъпки, застъпване на дати.
7. **Примерни данни** при първо стартиране: 6 категории, 12 коли, 8 клиенти, 7 резервации.

---

## Инсталация и стартиране

### Изисквания

- [.NET 10 SDK](https://dotnet.microsoft.com/download). Проверка: `dotnet --version` трябва да показва `10.x`.
- MS SQL Server – един от вариантите по-долу.
- Интернет при първото стартиране (за изтегляне на NuGet пакетите).

### Вариант А: Windows + Visual Studio + LocalDB (най-лесно)

LocalDB се инсталира заедно с Visual Studio (работното натоварване *ASP.NET and web development*).

1. Отворете `RentACar.Web/appsettings.json` и сменете `DefaultConnection` с:
   ```json
   "DefaultConnection": "Server=(localdb)\\MSSQLLocalDB;Database=RentACarDb;Trusted_Connection=True;TrustServerCertificate=True"
   ```
2. Отворете `RentACar.sln` с Visual Studio 2026 (или друга версия с поддръжка на .NET 10).
3. Изберете `RentACar.Web` като стартов проект и натиснете ▶ (**http**).

Без Visual Studio: в папката `RentACar.Web` изпълнете `dotnet run`.

### Вариант Б: macOS / Linux + Docker

1. Стартирайте SQL Server в Docker. Паролата трябва да съвпада с тази в `appsettings.json`:
   ```bash
   docker run -e 'ACCEPT_EULA=Y' -e 'MSSQL_SA_PASSWORD=RentACar123!' -p 1433:1433 --name rentacar-sql --platform linux/amd64 -d mcr.microsoft.com/mssql/server:2022-latest
   ```
   - На Mac с Apple чип (M1–M4) първо включете в Docker Desktop: *Settings → General → Use Rosetta for x86_64/amd64 emulation*.
   - Изчакайте около 30 секунди, докато сървърът тръгне. Проверка: `docker ps`.
   - При следващи стартирания е достатъчно `docker start rentacar-sql`.

2. `appsettings.json` вече е настроен за този контейнер:
   ```json
   "DefaultConnection": "Server=localhost,1433;Database=RentACarDb;User Id=sa;Password=RentACar123!;TrustServerCertificate=True;Encrypt=False"
   ```

3. Стартирайте:
   ```bash
   cd RentACar.Web
   dotnet run
   ```

### Какво става при първото стартиране

`Program.cs` извиква `DbSeeder`, който:
1. прилага миграциите от папка `Migrations` (създава базата и таблиците);
2. създава ролите `Admin` и `User` и двата демо профила;
3. ако базата е празна, добавя примерни данни.

След това сайтът е на **http://localhost:5080**. Спира се с `Ctrl + C`.

### AI асистент (по желание)

Без API ключ сайтът работи напълно, а чатът показва, че асистентът не е настроен.

1. Създайте **безплатен** ключ в [console.groq.com/keys](https://console.groq.com/keys). Започва с `gsk_`.
2. Създайте файла `RentACar.Web/appsettings.Development.json`. Той е в `.gitignore` и не се качва в GitHub:
   ```json
   {
     "Groq": {
       "ApiKey": "gsk_..."
     }
   }
   ```
   Алтернатива е .NET User Secrets: `dotnet user-secrets set "Groq:ApiKey" "gsk_..."` (в папка `RentACar.Web`).
3. Рестартирайте сайта.

За Claude API вместо Groq използвайте `"Anthropic": { "ApiKey": "sk-ant-..." }`. Ако са зададени и двата ключа, се ползва Groq.

### Тестове

От основната папка на проекта (тази с `RentACar.sln`):
```bash
dotnet test
```

---

## Структура на проекта

```
RentACar_2401261041/
├── RentACar.sln
├── RentACar.Web/                  ← уеб приложението
│   ├── Program.cs                 ← стартиране и настройка на услугите
│   ├── appsettings.json           ← връзка с базата, AI модел
│   ├── Models/                    ← таблиците: Category, Car, Customer, Reservation
│   ├── Data/                      ← ApplicationDbContext (връзки) и DbSeeder (примерни данни)
│   ├── Migrations/                ← EF Core миграции (създаване на базата)
│   ├── Controllers/               ← логика на страниците (CRUD, вход, права, резервации, чат)
│   ├── Views/                     ← Razor изгледи (.cshtml); Shared/ – меню, сортиране, страници, чат
│   ├── ViewModels/                ← модели за формите (вход, регистрация, профил, резервация, чат)
│   ├── Services/                  ← бизнес логика: правила за резервации, AI асистент
│   ├── Helpers/                   ← PaginatedList (страниране), AppRoles (роли)
│   └── wwwroot/                   ← CSS, JavaScript, снимки
└── RentACar.Tests/                ← Unit тестове (xUnit)
```

---

## Чести проблеми

| Съобщение | Решение |
|---|---|
| `Login failed for user 'sa'` | Паролата в `appsettings.json` не съвпада с тази на SQL Server контейнера. |
| `A network-related or instance-specific error` | SQL Server не работи. На Mac/Linux: `docker start rentacar-sql`. На Windows проверете LocalDB: `sqllocaldb info`. |
| `Address already in use` (порт 5080) | Сайтът вече е стартиран в друг терминал. Спрете го или сменете порта в `Properties/launchSettings.json`. |
| `The name '...' is used by an existing migration` | Не е нужно да се създават миграции. Те са включени в проекта. Само `dotnet run`. |
| Чатът: „API ключът е невалиден“ | В `appsettings.Development.json` е останал примерен текст вместо ключа `gsk_...`. |
| Бяла страница / липсващ дизайн | Bootstrap и jQuery се зареждат от CDN, затова е нужен интернет. |
