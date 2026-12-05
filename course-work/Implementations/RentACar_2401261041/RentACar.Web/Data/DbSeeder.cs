using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using RentACar.Web.Helpers;
using RentACar.Web.Models;
using RentACar.Web.Services;

namespace RentACar.Web.Data;

/// <summary>
/// Попълва базата с роли, администратор, обикновен потребител и примерни данни.
/// Изпълнява се при всяко стартиране, но добавя данни само ако ги няма.
/// </summary>
public static class DbSeeder
{
    public const string AdminEmail = "admin@rentacar.bg";
    public const string AdminPassword = "Admin123!";
    public const string UserEmail = "user@rentacar.bg";
    public const string UserPassword = "User123!";

    public static async Task SeedAsync(IServiceProvider services)
    {
        var db = services.GetRequiredService<ApplicationDbContext>();
        await db.Database.MigrateAsync();

        await SeedRolesAndUsersAsync(services);
        await SeedDataAsync(db);
        await EnsureDemoCustomerAsync(services, db);
    }

    /// <summary>Свързва демо потребителя с клиентски профил, за да може веднага да резервира.</summary>
    private static async Task EnsureDemoCustomerAsync(IServiceProvider services, ApplicationDbContext db)
    {
        var userManager = services.GetRequiredService<UserManager<IdentityUser>>();
        var user = await userManager.FindByEmailAsync(UserEmail);
        if (user == null || await db.Customers.AnyAsync(c => c.UserId == user.Id)) return;

        var customer = await db.Customers.FirstOrDefaultAsync(c => c.Email == UserEmail);
        if (customer == null)
        {
            customer = new Customer
            {
                FirstName = "Тест",
                LastName = "Потребител",
                Email = UserEmail,
                Phone = "0888000000",
                BirthDate = new DateTime(1999, 1, 1),
                DrivingExperienceYears = 4
            };
            db.Customers.Add(customer);
        }

        customer.UserId = user.Id;
        await db.SaveChangesAsync();
    }

    private static async Task SeedRolesAndUsersAsync(IServiceProvider services)
    {
        var roleManager = services.GetRequiredService<RoleManager<IdentityRole>>();
        var userManager = services.GetRequiredService<UserManager<IdentityUser>>();

        foreach (var role in AppRoles.All)
        {
            if (!await roleManager.RoleExistsAsync(role))
                await roleManager.CreateAsync(new IdentityRole(role));
        }

        await EnsureUserAsync(userManager, AdminEmail, AdminPassword, AppRoles.Admin);
        await EnsureUserAsync(userManager, UserEmail, UserPassword, AppRoles.User);
    }

    private static async Task EnsureUserAsync(UserManager<IdentityUser> userManager, string email, string password, string role)
    {
        var user = await userManager.FindByEmailAsync(email);
        if (user != null) return;

        user = new IdentityUser { UserName = email, Email = email, EmailConfirmed = true };
        var result = await userManager.CreateAsync(user, password);
        if (result.Succeeded)
            await userManager.AddToRoleAsync(user, role);
    }

    private static async Task SeedDataAsync(ApplicationDbContext db)
    {
        if (await db.Categories.AnyAsync()) return;

        var today = DateTime.Today;

        var economy = new Category { Name = "Икономичен", Description = "Малки и икономични коли за града.", SeatsCount = 5, DepositAmount = 200, CreatedOn = today.AddMonths(-6) };
        var family = new Category { Name = "Семеен", Description = "Просторни коли за семейни пътувания.", SeatsCount = 5, DepositAmount = 300, CreatedOn = today.AddMonths(-6) };
        var suv = new Category { Name = "SUV", Description = "Високи и стабилни автомобили за всякакви пътища.", SeatsCount = 5, DepositAmount = 500, CreatedOn = today.AddMonths(-5) };
        var van = new Category { Name = "Ван", Description = "За големи групи и багаж.", SeatsCount = 9, DepositAmount = 600, CreatedOn = today.AddMonths(-4) };
        var luxury = new Category { Name = "Луксозен", Description = "Премиум автомобили за специални поводи.", SeatsCount = 5, DepositAmount = 1000, CreatedOn = today.AddMonths(-3) };
        var sport = new Category { Name = "Спортен", Description = "Мощни двуместни автомобили.", SeatsCount = 2, DepositAmount = 1500, CreatedOn = today.AddMonths(-2), IsActive = false };
        db.Categories.AddRange(economy, family, suv, van, luxury, sport);

        var cars = new List<Car>
        {
            new() { Brand = "Toyota", Model = "Yaris", Year = 2022, PricePerDay = 30, Mileage = 35000, FuelType = "Хибрид", RegistrationDate = new DateTime(2022, 3, 10), Category = economy },
            new() { Brand = "Volkswagen", Model = "Polo", Year = 2021, PricePerDay = 28, Mileage = 52000, FuelType = "Бензин", RegistrationDate = new DateTime(2021, 5, 2), Category = economy },
            new() { Brand = "Dacia", Model = "Sandero", Year = 2023, PricePerDay = 25, Mileage = 18000, FuelType = "Газ", RegistrationDate = new DateTime(2023, 1, 20), Category = economy },
            new() { Brand = "Skoda", Model = "Octavia Combi", Year = 2022, PricePerDay = 42, Mileage = 61000, FuelType = "Дизел", RegistrationDate = new DateTime(2022, 7, 15), Category = family },
            new() { Brand = "Ford", Model = "Focus", Year = 2020, PricePerDay = 35, Mileage = 88000, FuelType = "Бензин", RegistrationDate = new DateTime(2020, 9, 1), Category = family },
            new() { Brand = "Toyota", Model = "RAV4", Year = 2023, PricePerDay = 65, Mileage = 22000, FuelType = "Хибрид", RegistrationDate = new DateTime(2023, 4, 4), Category = suv },
            new() { Brand = "Hyundai", Model = "Tucson", Year = 2022, PricePerDay = 58, Mileage = 40000, FuelType = "Дизел", RegistrationDate = new DateTime(2022, 2, 11), Category = suv },
            new() { Brand = "Mercedes-Benz", Model = "Vito", Year = 2021, PricePerDay = 90, Mileage = 120000, FuelType = "Дизел", RegistrationDate = new DateTime(2021, 6, 30), Category = van },
            new() { Brand = "BMW", Model = "530e", Year = 2023, PricePerDay = 120, Mileage = 15000, FuelType = "Хибрид", RegistrationDate = new DateTime(2023, 8, 8), Category = luxury },
            new() { Brand = "Tesla", Model = "Model 3", Year = 2024, PricePerDay = 95, Mileage = 9000, FuelType = "Електрически", RegistrationDate = new DateTime(2024, 1, 15), Category = luxury },
            new() { Brand = "Porsche", Model = "911", Year = 2022, PricePerDay = 350, Mileage = 12000, FuelType = "Бензин", RegistrationDate = new DateTime(2022, 10, 1), Category = sport, IsAvailable = false },
            new() { Brand = "Renault", Model = "Clio", Year = 2019, PricePerDay = 22, Mileage = 140000, FuelType = "Бензин", RegistrationDate = new DateTime(2019, 4, 12), Category = economy, IsAvailable = false }
        };
        db.Cars.AddRange(cars);

        var customers = new List<Customer>
        {
            new() { FirstName = "Иван", LastName = "Петров", Email = "ivan.petrov@example.com", Phone = "0888123456", BirthDate = new DateTime(1990, 5, 14), DrivingExperienceYears = 12, DiscountPercent = 0 },
            new() { FirstName = "Мария", LastName = "Георгиева", Email = "maria.g@example.com", Phone = "0899765432", BirthDate = new DateTime(1985, 11, 2), DrivingExperienceYears = 18, DiscountPercent = 10, IsVip = true },
            new() { FirstName = "Георги", LastName = "Димитров", Email = "georgi.d@example.com", Phone = "0877111222", BirthDate = new DateTime(1998, 2, 20), DrivingExperienceYears = 5, DiscountPercent = 0 },
            new() { FirstName = "Елена", LastName = "Николова", Email = "elena.n@example.com", Phone = "0886333444", BirthDate = new DateTime(1979, 7, 7), DrivingExperienceYears = 25, DiscountPercent = 15, IsVip = true },
            new() { FirstName = "Николай", LastName = "Стоянов", Email = "nikolay.s@example.com", Phone = "0895555666", BirthDate = new DateTime(2001, 9, 30), DrivingExperienceYears = 3, DiscountPercent = 0 },
            new() { FirstName = "Десислава", LastName = "Иванова", Email = "desi.i@example.com", Phone = "0878777888", BirthDate = new DateTime(1993, 12, 12), DrivingExperienceYears = 9, DiscountPercent = 5 },
            new() { FirstName = "Петър", LastName = "Колев", Email = "petar.k@example.com", Phone = "0887999000", BirthDate = new DateTime(1988, 3, 3), DrivingExperienceYears = 14, DiscountPercent = 0 }
        };
        db.Customers.AddRange(customers);

        Reservation Make(Car car, Customer customer, int startOffset, int days, string status, string? notes = null)
        {
            var start = today.AddDays(startOffset);
            var end = start.AddDays(days);
            return new Reservation
            {
                Car = car,
                Customer = customer,
                StartDate = start,
                EndDate = end,
                Status = status,
                Notes = notes,
                CreatedOn = today.AddDays(startOffset - 7),
                TotalPrice = ReservationRules.CalculateTotal(car.PricePerDay, start, end, customer.DiscountPercent)
            };
        }

        db.Reservations.AddRange(
            Make(cars[0], customers[0], -20, 3, ReservationRules.Completed, "Върната навреме."),
            Make(cars[5], customers[1], -10, 7, ReservationRules.Completed, "Почивка в планината."),
            Make(cars[3], customers[2], -2, 5, ReservationRules.Confirmed),
            Make(cars[8], customers[3], 3, 2, ReservationRules.Confirmed, "Сватба."),
            Make(cars[7], customers[4], 10, 4, ReservationRules.Pending, "Екскурзия с приятели."),
            Make(cars[1], customers[5], 5, 10, ReservationRules.Pending),
            Make(cars[9], customers[6], 1, 3, ReservationRules.Cancelled, "Клиентът се отказа.")
        );

        await db.SaveChangesAsync();
    }
}
