| Поле | Стойност |
|---|---|
| **Име и фамилия** | Искрен Илиев|
| **Факултетен номер** | `2401261032`|
| **Име на проекта** | Notvistech - Уеб приложение за онлайн магазин за компютърни компоненти, периферия и игри.|
| **Технологии** | ASP.NET Core, C#, React, TypeScript, PostgreSQL, Entity Framework Core |

Уеб приложение за онлайн магазин за компютърни компоненти, периферия и игри. Backend-ът е изграден с ASP.NET Core Minimal APIs, Entity Framework Core и PostgreSQL. Frontend-ът е React с TypeScript и Vite.

## Съдържание

- [Изисквания](#изисквания)
- [Стартиране на приложението](#стартиране-на-приложението)
- [Потребителски роли и тестови акаунти](#потребителски-роли-и-тестови-акаунти)
- [База данни](#база-данни)
- [API](#api)
- [Автентикация и достъп](#автентикация-и-достъп)
- [Технологии](#технологии)

## Изисквания

- .NET SDK, съвместим с проекта.
- PostgreSQL.
- Инструмент за управление на PostgreSQL, например pgAdmin, ако се използва графичен интерфейс.

## Стартиране на приложението

### 1. Стартиране и свързване с базата данни

Файловете, свързани с базата данни, се намират в папка `DatabaseFile`.

За връзка към PostgreSQL използвайте следните предоставени за проекта данни:

| Параметър | Стойност |
|---|---|
| Потребител | `postgres` |
| Парола | `user123` |

Стартирайте/отворете PostgreSQL базата данни според конфигурацията и файловете в `DatabaseFile`, преди да стартирате backend приложението.

### 2. Стартиране на ASP.NET Core backend-а

Отворете терминал в папката `DistributedSystemsCourseWorkProject`, в която се намира `Program.cs` и `.csproj` файлът:

```bash
cd DistributedSystemsCourseWorkProject
dotnet run
```

При успешно стартиране сървърът е достъпен на:

**http://localhost:5034**

Отворете адреса ръчно в браузър.

## 3. Потребителски роли и тестови акаунти

Системата поддържа две роли:

- **Admin** — администраторски достъп до управлението на продукти и поръчки.
- **User** — стандартен потребителски достъп до профила, количката и създаването на поръчки.

Тестови акаунти:

| Роля | Потребителско име | Парола |
|---|---|---|
| Admin | `admin` | `admin123` |
| User | `user` | `userp123` |

Паролите на потребителите се съхраняват като хешове, а не като обикновен текст.

## База данни

Базата данни се управлява чрез Entity Framework Core и PostgreSQL provider-а Npgsql. Структурата се дефинира от моделите и конфигурацията в `DatabaseContext`; миграциите на EF Core създават и актуализират схемата.

### Таблици

#### `Categories`

Съхранява продуктовите категории.

| Колона | Описание |
|---|---|
| `Id` | Първичен ключ. |
| `Name` | Име на категорията (задължително, до 32 символа). |

#### `Products`

Съхранява продуктите в каталога.

| Колона | Описание |
|---|---|
| `Id` | Първичен ключ. |
| `Name` | Име на продукта (задължително, до 64 символа). |
| `Brand` | Производител/марка (задължително, до 64 символа). |
| `CategoryId` | Външен ключ към `Categories.Id`. |
| `Description` | Описание (задължително, до 2048 символа). |
| `Price` | Цена с точност `numeric(18,2)`/конфигурираната precision; моделът допуска стойности от 0.01 до 25000. |
| `IsActive` | Дали продуктът е активен; по подразбиране `true`. |
| `IsDeleted` | Логическо изтриване; по подразбиране `false`. |
| `Specifications` | Допълнителни характеристики, съхранявани като PostgreSQL `jsonb` (`Dictionary<string,string>`). |

#### `ProductImages`

Съхранява изображението на продукт.

| Колона | Описание |
|---|---|
| `Id` | Първичен ключ. |
| `ProductId` | Външен ключ към `Products.Id`; уникален заради връзката 1:1. |
| `Data` | Съдържание на изображението като `byte[]` (PostgreSQL `bytea`). |

#### `Users`

Съхранява потребителските акаунти.

| Колона | Описание |
|---|---|
| `Id` | Първичен ключ. |
| `Username` | Потребителско име (задължително, до 32 символа; уникален индекс). |
| `Email` | Имейл (задължителен, до 256 символа; уникален индекс). |
| `PasswordHash` | Хеш на паролата. |
| `Role` | Роля на потребителя, записвана като текст (`User` или `Admin`). |
| `CreatedAt` | Дата и час на създаване (UTC). |

#### `Orders`

Съхранява направените поръчки.

| Колона | Описание |
|---|---|
| `Id` | Първичен ключ. |
| `UserId` | Външен ключ към `Users.Id`. |
| `CreatedAt` | Дата и час на създаване; върху колоната има индекс. |
| `Address` | Адрес за доставка (задължителен, до 300 символа). |
| `Phone` | Телефон за връзка (задължителен, до 32 символа). |
| `Status` | Статус на поръчката, записван като текст; начална стойност `Pending`. |

#### `OrderItems`

Съхранява редовете/продуктите в дадена поръчка.

| Колона | Описание |
|---|---|
| `Id` | Първичен ключ. |
| `OrderId` | Външен ключ към `Orders.Id`. |
| `ProductId` | Външен ключ към `Products.Id`. |
| `Quantity` | Количество; базовото ограничение изисква стойност над 0. |
| `UnitPrice` | Единична цена към момента на поръчката (`numeric(18,2)`). |

#### `CartItems`

Съхранява продуктите в количките на потребителите.

| Колона | Описание |
|---|---|
| `Id` | Първичен ключ. |
| `UserId` | Външен ключ към `Users.Id`. |
| `ProductId` | Външен ключ към `Products.Id`. |
| `UnitPrice` | Цена, записана при добавянето на продукта в количката. |
| `Quantity` | Количество; базовото ограничение изисква стойност над 0. |

Върху комбинацията (`UserId`, `ProductId`, `UnitPrice`) има уникален индекс. Така един и същ продукт може да има отделни редове в количката, ако е добавен на различни цени.

### Връзки между таблиците

| Главна таблица | Свързана таблица | Кардиналност | Външен ключ | Правило при изтриване |
|---|---|---:|---|---|
| `Categories` | `Products` | 1:N | `Products.CategoryId` | `Restrict` |
| `Products` | `ProductImages` | 1:0..1 | `ProductImages.ProductId` | `Cascade` |
| `Users` | `Orders` | 1:N | `Orders.UserId` | `Restrict` |
| `Orders` | `OrderItems` | 1:N | `OrderItems.OrderId` | `Cascade` |
| `Products` | `OrderItems` | 1:N | `OrderItems.ProductId` | `Restrict` |
| `Users` | `CartItems` | 1:N | `CartItems.UserId` | `Cascade` |
| `Products` | `CartItems` | 1:N | `CartItems.ProductId` | `Cascade` |

`OrderItems` е междинна таблица между `Orders` и `Products` и съдържа допълнителни данни за покупката — количество и единична цена. `CartItems` свързва `Users` и `Products` и пази количество и цена в количката.

### ER диаграма

```mermaid
erDiagram
    Categories ||--o{ Products : "съдържа"
    Products ||--o| ProductImages : "има изображение"
    Users ||--o{ Orders : "прави"
    Orders ||--|{ OrderItems : "съдържа"
    Products ||--o{ OrderItems : "участва в"
    Users ||--o{ CartItems : "има"
    Products ||--o{ CartItems : "добавя се в"

    Categories {
        bigint Id PK
        varchar Name
    }
    Products {
        bigint Id PK
        varchar Name
        varchar Brand
        bigint CategoryId FK
        varchar Description
        numeric Price
        boolean IsActive
        boolean IsDeleted
        jsonb Specifications
    }
    ProductImages {
        bigint Id PK
        bigint ProductId FK
        bytea Data
    }
    Users {
        bigint Id PK
        varchar Username UK
        varchar Email UK
        text PasswordHash
        varchar Role
        timestamp CreatedAt
    }
    Orders {
        bigint Id PK
        bigint UserId FK
        timestamp CreatedAt
        varchar Address
        varchar Phone
        varchar Status
    }
    OrderItems {
        bigint Id PK
        bigint OrderId FK
        bigint ProductId FK
        int Quantity
        numeric UnitPrice
    }
    CartItems {
        bigint Id PK
        bigint UserId FK
        bigint ProductId FK
        numeric UnitPrice
        int Quantity
    }
```

### Допълнителни ограничения и поведение

- `Users.Username` и `Users.Email` са уникални.
- `OrderItems.Quantity` и `CartItems.Quantity` трябва да са по-големи от 0.
- `Products.Specifications` се съхранява като `jsonb`.
- Изтриването на продукт от каталога е логическо: `IsDeleted` се задава на `true`, а `IsActive` — на `false`.
- При създаване на поръчка редовете от количката се прехвърлят в `OrderItems`, след което количката се изчиства.
- `OrderItems.UnitPrice` пази цената към момента на поръчката, а не непременно текущата цена на продукта.

## API

Всички API маршрути са с префикс `/api`. Базов адрес:

```text
http://localhost:5034/api
```

### Автентикация — `/api/auth`

| HTTP метод | Endpoint | Достъп | Описание |
|---|---|---|---|
| `POST` | `/api/auth/register` | Публичен | Регистрира потребител. При успех задава auth cookie и връща потребителските данни. |
| `POST` | `/api/auth/login` | Публичен | Вход с потребителско име или имейл и парола. Задава auth cookie. |
| `POST` | `/api/auth/logout` | Публичен | Изтрива auth cookie. |
| `GET` | `/api/auth/me` | Изисква валиден JWT за данни за профила | Връща текущия потребител; ако няма валиден `sub` claim или потребителят не съществува, връща `204 No Content`. |

Автентикацията използва JWT, съхраняван в HttpOnly cookie с име `access_token`.

### Продукти — `/api/products`

| HTTP метод | Endpoint | Достъп | Описание |
|---|---|---|---|
| `GET` | `/api/products/` | Публичен | Връща продукти; поддържа филтриране по категории, марки, ценови диапазон и търсене, както и сортиране. |
| `GET` | `/api/products/{id}` | Публичен | Връща продукт по ID, ако не е логически изтрит. |
| `POST` | `/api/products/` | Admin | Създава продукт. Ако описанието липсва, кодът опитва да го генерира чрез Cloudflare AI. |
| `PUT` | `/api/products/{id}` | Admin | Редактира продукт. |
| `PUT` | `/api/products/{id}/restore` | Admin | Възстановява логически изтрит продукт. |
| `DELETE` | `/api/products/{id}` | Admin | Логически изтрива продукт (`IsDeleted = true`, `IsActive = false`). |
| `POST` | `/api/products/{id}/generate-image` | Admin | Генерира изображение чрез Cloudflare AI и го записва в `ProductImages`. |
| `GET` | `/api/products/{id}/image` | Публичен; Admin може да достъпва и изображение на логически изтрит продукт | Връща изображението на продукта. |
| `GET` | `/api/products/brands` | Публичен | Връща уникалните марки; може да се филтрира по категории. |
| `GET` | `/api/products/price-range` | Публичен | Връща минималната и максималната цена; може да се филтрира по категории. |
| `POST` | `/api/products/{id}/upload-image` | Admin | Качва локално изображение (до 5 MB). |
| `GET` | `/api/products/categories` | Публичен | Връща категориите. |

Параметри за `GET /api/products/`:

| Параметър | Значение |
|---|---|
| `categoryIds` | ID-та на категории, разделени със запетая. |
| `brand` | Един или повече параметри `brand`. |
| `sortBy` | `name`, `name_desc`, `price`, `price_desc`, `brand`, `newest`. |
| `search` | Търсене по име, марка или ID; `#ID` търси точно по ID. |
| `minPrice` | Минимална цена. |
| `maxPrice` | Максимална цена. |
| `includeDeleted` | Включва неактивни/изтрити продукти само за Admin. |

За `/brands` и `/price-range` се поддържа `categoryIds`.

### Количка — `/api/cart`

Всички маршрути в тази група изискват автентикация. Потребителят работи само със собствената си количка.

| HTTP метод | Endpoint | Достъп | Описание |
|---|---|---|---|
| `GET` | `/api/cart/` | User/Admin | Връща количката на текущия потребител. |
| `POST` | `/api/cart/items` | User/Admin | Добавя продукт с подадено количество; цената се взема от базата данни. |
| `PUT` | `/api/cart/items/{id}` | User/Admin | Променя количеството на ред от собствената количка. |
| `DELETE` | `/api/cart/items/{id}` | User/Admin | Премахва ред от собствената количка. |
| `DELETE` | `/api/cart/` | User/Admin | Изчиства цялата количка на текущия потребител. |

Количеството трябва да е поне 1. Неактивни или логически изтрити продукти не могат да бъдат добавяни в количката.

### Поръчки — `/api/orders`

| HTTP метод | Endpoint | Достъп | Описание |
|---|---|---|---|
| `POST` | `/api/orders/` | User/Admin | Създава поръчка от количката на текущия потребител и изчиства количката. |
| `GET` | `/api/orders/` | Admin | Връща до 500 поръчки, подредени от най-новите, с потребител и артикули. |
| `PUT` | `/api/orders/{id}/status` | Admin | Променя статуса на поръчка: `Pending`, `Approved` или `Declined`. |
| `DELETE` | `/api/orders/{id}` | Admin | Изтрива поръчка; нейните `OrderItems` се изтриват каскадно. |

При създаване на поръчка адресът трябва да съдържа поне 5 символа, телефонът трябва да премине проверката за валиден формат, количката не трябва да е празна и всички продукти трябва да са активни и неизтрити.

## Автентикация и достъп

- При успешен вход или регистрация backend-ът създава JWT и го записва в HttpOnly cookie `access_token`.
- Frontend заявките трябва да изпращат credentials/cookies (`credentials: "include"`).
- Администраторските операции са защитени с policy `AdminOnly`, която изисква роля `Admin`.
- Маршрутите за количката изискват автентикация.
- Регистрацията създава стандартен потребител с роля `User`.

## Технологии

- **Backend:** C#, ASP.NET Core Minimal APIs
- **ORM:** Entity Framework Core
- **Database:** PostgreSQL, Npgsql
- **Authentication:** JWT Bearer Authentication в HttpOnly cookie
- **Frontend:** React, TypeScript, Vite, Material UI
- **AI интеграция:** Cloudflare AI за генериране на продуктови описания и изображения
