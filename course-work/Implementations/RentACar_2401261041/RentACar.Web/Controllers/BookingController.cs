using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using RentACar.Web.Data;
using RentACar.Web.Helpers;
using RentACar.Web.Models;
using RentACar.Web.Services;
using RentACar.Web.ViewModels;

namespace RentACar.Web.Controllers;

/// <summary>
/// Самостоятелни резервации от клиентите (за всеки влязъл потребител).
/// Клиентът изпраща заявка → тя е „Чакаща“ → администраторът я потвърждава или отказва.
/// </summary>
[Authorize]
public class BookingController : Controller
{
    private const int PageSize = 5;
    private const int MaxRentalDays = 30;

    private readonly ApplicationDbContext _context;
    private readonly UserManager<IdentityUser> _userManager;

    public BookingController(ApplicationDbContext context, UserManager<IdentityUser> userManager)
    {
        _context = context;
        _userManager = userManager;
    }

    // ---------- Профил на клиента ----------

    public async Task<IActionResult> Profile(string? returnUrl = null)
    {
        var customer = await GetMyCustomerAsync();
        var model = customer == null
            ? new BookingProfileViewModel()
            : new BookingProfileViewModel
            {
                FirstName = customer.FirstName,
                LastName = customer.LastName,
                Phone = customer.Phone,
                BirthDate = customer.BirthDate,
                DrivingExperienceYears = customer.DrivingExperienceYears
            };

        ViewData["ReturnUrl"] = returnUrl;
        ViewData["IsNew"] = customer == null;
        return View(model);
    }

    [HttpPost]
    [ValidateAntiForgeryToken]
    public async Task<IActionResult> Profile(BookingProfileViewModel model, string? returnUrl = null)
    {
        var user = await _userManager.GetUserAsync(User);
        if (user == null) return Challenge();

        var customer = await GetMyCustomerAsync();
        var email = user.Email ?? user.UserName ?? string.Empty;

        if (model.BirthDate.Date > DateTime.Today.AddYears(-18))
            ModelState.AddModelError(nameof(model.BirthDate), "Трябва да сте навършили 18 години.");

        if (customer == null)
        {
            // Ако администраторът вече е въвел клиент със същия имейл – свързваме го с профила
            customer = await _context.Customers.FirstOrDefaultAsync(c => c.Email == email);
            if (customer != null && customer.UserId != null && customer.UserId != user.Id)
                ModelState.AddModelError(string.Empty, "Вече има клиент с този имейл, свързан с друг профил.");
        }

        if (!ModelState.IsValid)
        {
            ViewData["ReturnUrl"] = returnUrl;
            ViewData["IsNew"] = customer?.UserId == null;
            return View(model);
        }

        if (customer == null)
        {
            customer = new Customer { Email = email };
            _context.Customers.Add(customer);
        }

        customer.UserId = user.Id;
        customer.FirstName = model.FirstName;
        customer.LastName = model.LastName;
        customer.Phone = model.Phone;
        customer.BirthDate = model.BirthDate;
        customer.DrivingExperienceYears = model.DrivingExperienceYears;

        await _context.SaveChangesAsync();
        TempData["Success"] = "Профилът е запазен.";

        if (!string.IsNullOrEmpty(returnUrl) && Url.IsLocalUrl(returnUrl))
            return Redirect(returnUrl);
        return RedirectToAction(nameof(My));
    }

    // ---------- Нова заявка за резервация ----------

    public async Task<IActionResult> Create(int carId)
    {
        var customer = await GetMyCustomerAsync();
        if (customer == null)
        {
            TempData["Error"] = "Преди първата си резервация попълнете профила си.";
            return RedirectToAction(nameof(Profile), new { returnUrl = Url.Action(nameof(Create), new { carId }) });
        }

        var car = await LoadCarAsync(carId);
        if (car == null) return NotFound();
        if (!car.IsAvailable)
        {
            TempData["Error"] = "Този автомобил в момента не се отдава под наем.";
            return RedirectToAction("Details", "Cars", new { id = carId });
        }

        await PrepareCreateViewAsync(car, customer);
        return View(new BookingCreateViewModel { CarId = carId });
    }

    [HttpPost]
    [ValidateAntiForgeryToken]
    public async Task<IActionResult> Create(BookingCreateViewModel model)
    {
        var customer = await GetMyCustomerAsync();
        if (customer == null) return RedirectToAction(nameof(Profile));

        var car = await LoadCarAsync(model.CarId);
        if (car == null) return NotFound();

        var start = model.StartDate.Date;
        var end = model.EndDate.Date;

        if (!car.IsAvailable)
            ModelState.AddModelError(string.Empty, "Този автомобил в момента не се отдава под наем.");
        if (start < DateTime.Today)
            ModelState.AddModelError(nameof(model.StartDate), "Началната дата не може да е в миналото.");
        if (end <= start)
            ModelState.AddModelError(nameof(model.EndDate), "Крайната дата трябва да е поне един ден след началната.");
        else if ((end - start).Days > MaxRentalDays)
            ModelState.AddModelError(nameof(model.EndDate), $"Може да наемете кола за най-много {MaxRentalDays} дни.");

        if (ModelState.IsValid && await _context.IsCarBusyAsync(car.Id, start, end))
            ModelState.AddModelError(string.Empty, "За съжаление колата вече е заета за част от тези дати. Изберете други дати.");

        if (!ModelState.IsValid)
        {
            await PrepareCreateViewAsync(car, customer);
            return View(model);
        }

        var reservation = new Reservation
        {
            CarId = car.Id,
            CustomerId = customer.Id,
            StartDate = start,
            EndDate = end,
            Notes = model.Notes,
            Status = ReservationRules.Pending,
            CreatedOn = DateTime.Now,
            TotalPrice = ReservationRules.CalculateTotal(car.PricePerDay, start, end, customer.DiscountPercent)
        };

        _context.Reservations.Add(reservation);
        await _context.SaveChangesAsync();

        TempData["Success"] = $"Заявката за {car.Brand} {car.Model} е изпратена ({reservation.TotalPrice:0.00} €). Ще бъде потвърдена от администратор.";
        return RedirectToAction(nameof(My));
    }

    // ---------- Моите резервации (Read: търсене, сортиране, страниране) ----------

    public async Task<IActionResult> My(string? searchText, string? status, string? sortOrder, int? pageNumber)
    {
        var customer = await GetMyCustomerAsync();
        int customerId = customer?.Id ?? -1;
        ViewData["HasProfile"] = customer != null;

        IQueryable<Reservation> query = _context.Reservations
            .Include(r => r.Car)
            .Where(r => r.CustomerId == customerId)
            .AsNoTracking();

        // Критерий 1: марка или модел
        if (!string.IsNullOrWhiteSpace(searchText))
            query = query.Where(r => r.Car!.Brand.Contains(searchText) || r.Car!.Model.Contains(searchText));

        // Критерий 2: статус
        if (!string.IsNullOrWhiteSpace(status))
            query = query.Where(r => r.Status == status);

        query = sortOrder switch
        {
            "start" => query.OrderBy(r => r.StartDate),
            "price" => query.OrderBy(r => r.TotalPrice),
            "price_desc" => query.OrderByDescending(r => r.TotalPrice),
            "created" => query.OrderBy(r => r.CreatedOn),
            "created_desc" => query.OrderByDescending(r => r.CreatedOn),
            _ => query.OrderByDescending(r => r.StartDate)
        };

        var filters = new Dictionary<string, string>();
        if (!string.IsNullOrWhiteSpace(searchText)) filters["searchText"] = searchText;
        if (!string.IsNullOrWhiteSpace(status)) filters["status"] = status;

        ViewData["Filters"] = filters;
        ViewData["CurrentSort"] = sortOrder;

        return View(await PaginatedList<Reservation>.CreateAsync(query, pageNumber ?? 1, PageSize));
    }

    // ---------- Отказ от собствена резервация ----------

    [HttpPost]
    [ValidateAntiForgeryToken]
    public async Task<IActionResult> Cancel(int id)
    {
        var customer = await GetMyCustomerAsync();
        int customerId = customer?.Id ?? -1;

        var reservation = await _context.Reservations.FirstOrDefaultAsync(r => r.Id == id && r.CustomerId == customerId);
        if (reservation == null) return NotFound();

        bool canCancel = (reservation.Status == ReservationRules.Pending || reservation.Status == ReservationRules.Confirmed)
                         && reservation.StartDate.Date > DateTime.Today;

        if (!canCancel)
        {
            TempData["Error"] = "Тази резервация вече не може да бъде отменена.";
        }
        else
        {
            const string note = "Отменена от клиента.";
            var combined = string.IsNullOrEmpty(reservation.Notes) ? note : $"{reservation.Notes} | {note}";

            reservation.Status = ReservationRules.Cancelled;
            reservation.Notes = combined.Length > 500 ? combined[..500] : combined;
            await _context.SaveChangesAsync();
            TempData["Success"] = "Резервацията е отменена.";
        }

        return RedirectToAction(nameof(My));
    }

    // ---------- Помощни методи ----------

    private async Task<Customer?> GetMyCustomerAsync()
    {
        var userId = _userManager.GetUserId(User);
        if (userId == null) return null;
        return await _context.Customers.FirstOrDefaultAsync(c => c.UserId == userId);
    }

    private Task<Car?> LoadCarAsync(int carId)
        => _context.Cars.Include(c => c.Category).AsNoTracking().FirstOrDefaultAsync(c => c.Id == carId);

    private async Task PrepareCreateViewAsync(Car car, Customer customer)
    {
        ViewData["Car"] = car;
        ViewData["Discount"] = customer.DiscountPercent;
        ViewData["BusyPeriods"] = await _context.Reservations
            .Where(r => r.CarId == car.Id && r.Status != ReservationRules.Cancelled && r.EndDate >= DateTime.Today)
            .OrderBy(r => r.StartDate)
            .Select(r => new BusyPeriod(r.StartDate, r.EndDate))
            .ToListAsync();
    }
}
