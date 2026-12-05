using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using RentACar.Web.Data;
using RentACar.Web.Helpers;
using RentACar.Web.Models;
using RentACar.Web.Services;

namespace RentACar.Web.Controllers;

public class ReservationsController : Controller
{
    private const int PageSize = 5;
    private readonly ApplicationDbContext _context;

    public ReservationsController(ApplicationDbContext context) => _context = context;

    // READ – списък
    public async Task<IActionResult> Index(string? searchText, string? status, string? sortOrder, int? pageNumber)
    {
        IQueryable<Reservation> query = _context.Reservations
            .Include(r => r.Car)
            .Include(r => r.Customer)
            .AsNoTracking();
        bool canFilter = User.Identity?.IsAuthenticated == true;

        if (User.IsInRole(AppRoles.Admin))
            ViewData["PendingCount"] = await _context.Reservations.CountAsync(r => r.Status == ReservationRules.Pending);

        if (!canFilter)
        {
            ViewData["Filters"] = new Dictionary<string, string>();
            return View(await PaginatedList<Reservation>.AllAsync(query.OrderByDescending(r => r.StartDate)));
        }

        // Критерий 1: клиент или автомобил
        if (!string.IsNullOrWhiteSpace(searchText))
        {
            query = query.Where(r =>
                r.Customer!.FirstName.Contains(searchText) ||
                r.Customer!.LastName.Contains(searchText) ||
                r.Car!.Brand.Contains(searchText) ||
                r.Car!.Model.Contains(searchText));
        }

        // Критерий 2: статус
        if (!string.IsNullOrWhiteSpace(status))
            query = query.Where(r => r.Status == status);

        query = sortOrder switch
        {
            "start" => query.OrderBy(r => r.StartDate),
            "end" => query.OrderBy(r => r.EndDate),
            "end_desc" => query.OrderByDescending(r => r.EndDate),
            "price" => query.OrderBy(r => r.TotalPrice),
            "price_desc" => query.OrderByDescending(r => r.TotalPrice),
            "customer" => query.OrderBy(r => r.Customer!.LastName),
            "customer_desc" => query.OrderByDescending(r => r.Customer!.LastName),
            "created" => query.OrderBy(r => r.CreatedOn),
            "created_desc" => query.OrderByDescending(r => r.CreatedOn),
            _ => query.OrderByDescending(r => r.StartDate) // по подразбиране: най-новите първо
        };

        var filters = new Dictionary<string, string>();
        if (!string.IsNullOrWhiteSpace(searchText)) filters["searchText"] = searchText;
        if (!string.IsNullOrWhiteSpace(status)) filters["status"] = status;

        ViewData["Filters"] = filters;
        ViewData["CurrentSort"] = sortOrder;

        return View(await PaginatedList<Reservation>.CreateAsync(query, pageNumber ?? 1, PageSize));
    }

    // READ – детайли
    public async Task<IActionResult> Details(int? id)
    {
        if (id == null) return NotFound();

        var reservation = await _context.Reservations
            .Include(r => r.Car).ThenInclude(c => c!.Category)
            .Include(r => r.Customer)
            .AsNoTracking()
            .FirstOrDefaultAsync(r => r.Id == id);

        return reservation == null ? NotFound() : View(reservation);
    }

    // CREATE
    [Authorize(Roles = AppRoles.Admin)]
    public async Task<IActionResult> Create()
    {
        var reservation = new Reservation();
        await PopulateListsAsync();
        return View(reservation);
    }

    [HttpPost]
    [ValidateAntiForgeryToken]
    [Authorize(Roles = AppRoles.Admin)]
    public async Task<IActionResult> Create([Bind("StartDate,EndDate,Status,Notes,CarId,CustomerId")] Reservation reservation)
    {
        await ValidateAndCalculateAsync(reservation, isNew: true);

        if (!ModelState.IsValid)
        {
            await PopulateListsAsync();
            return View(reservation);
        }

        reservation.CreatedOn = DateTime.Now;
        _context.Add(reservation);
        await _context.SaveChangesAsync();

        TempData["Success"] = $"Резервацията е създадена. Обща цена: {reservation.TotalPrice:0.00} €.";
        return RedirectToAction(nameof(Index));
    }

    // UPDATE
    [Authorize(Roles = AppRoles.Admin)]
    public async Task<IActionResult> Edit(int? id)
    {
        if (id == null) return NotFound();
        var reservation = await _context.Reservations.FindAsync(id);
        if (reservation == null) return NotFound();

        await PopulateListsAsync();
        return View(reservation);
    }

    [HttpPost]
    [ValidateAntiForgeryToken]
    [Authorize(Roles = AppRoles.Admin)]
    public async Task<IActionResult> Edit(int id, [Bind("Id,StartDate,EndDate,Status,Notes,CarId,CustomerId,CreatedOn")] Reservation reservation)
    {
        if (id != reservation.Id) return NotFound();

        await ValidateAndCalculateAsync(reservation, isNew: false);

        if (!ModelState.IsValid)
        {
            await PopulateListsAsync();
            return View(reservation);
        }

        try
        {
            _context.Update(reservation);
            await _context.SaveChangesAsync();
        }
        catch (DbUpdateConcurrencyException)
        {
            if (!await _context.Reservations.AnyAsync(r => r.Id == id)) return NotFound();
            throw;
        }

        TempData["Success"] = $"Резервацията е обновена. Обща цена: {reservation.TotalPrice:0.00} €.";
        return RedirectToAction(nameof(Index));
    }

    // DELETE
    [Authorize(Roles = AppRoles.Admin)]
    public async Task<IActionResult> Delete(int? id)
    {
        if (id == null) return NotFound();

        var reservation = await _context.Reservations
            .Include(r => r.Car)
            .Include(r => r.Customer)
            .AsNoTracking()
            .FirstOrDefaultAsync(r => r.Id == id);

        return reservation == null ? NotFound() : View(reservation);
    }

    [HttpPost, ActionName("Delete")]
    [ValidateAntiForgeryToken]
    [Authorize(Roles = AppRoles.Admin)]
    public async Task<IActionResult> DeleteConfirmed(int id)
    {
        var reservation = await _context.Reservations.FindAsync(id);
        if (reservation == null) return NotFound();

        _context.Reservations.Remove(reservation);
        await _context.SaveChangesAsync();
        TempData["Success"] = "Резервацията е изтрита.";
        return RedirectToAction(nameof(Index));
    }

    // ПОТВЪРЖДАВАНЕ / ОТКАЗВАНЕ на заявки, направени от клиентите
    [HttpPost]
    [ValidateAntiForgeryToken]
    [Authorize(Roles = AppRoles.Admin)]
    public Task<IActionResult> Confirm(int id)
        => ChangePendingStatusAsync(id, ReservationRules.Confirmed, "Резервацията е потвърдена.");

    [HttpPost]
    [ValidateAntiForgeryToken]
    [Authorize(Roles = AppRoles.Admin)]
    public Task<IActionResult> Reject(int id)
        => ChangePendingStatusAsync(id, ReservationRules.Cancelled, "Резервацията е отказана.");

    private async Task<IActionResult> ChangePendingStatusAsync(int id, string newStatus, string message)
    {
        var reservation = await _context.Reservations.FindAsync(id);
        if (reservation == null) return NotFound();

        if (reservation.Status != ReservationRules.Pending)
        {
            TempData["Error"] = "Само чакащи резервации могат да се потвърждават или отказват.";
        }
        else
        {
            reservation.Status = newStatus;
            await _context.SaveChangesAsync();
            TempData["Success"] = message;
        }

        return RedirectToAction(nameof(Index), new { status = ReservationRules.Pending });
    }

    // ---------- Помощни методи ----------

    /// <summary>
    /// Проверява датите, дали колата е свободна, и изчислява общата цена.
    /// </summary>
    private async Task ValidateAndCalculateAsync(Reservation reservation, bool isNew)
    {
        if (!ReservationRules.Statuses.Contains(reservation.Status))
            ModelState.AddModelError(nameof(Reservation.Status), "Невалиден статус.");

        bool datesOk = reservation.EndDate.Date > reservation.StartDate.Date;
        if (!datesOk)
            ModelState.AddModelError(nameof(Reservation.EndDate), "Крайната дата трябва да е поне един ден след началната.");

        var car = await _context.Cars.AsNoTracking().FirstOrDefaultAsync(c => c.Id == reservation.CarId);
        var customer = await _context.Customers.AsNoTracking().FirstOrDefaultAsync(c => c.Id == reservation.CustomerId);

        if (car == null)
            ModelState.AddModelError(nameof(Reservation.CarId), "Изберете автомобил.");
        else if (isNew && !car.IsAvailable)
            ModelState.AddModelError(nameof(Reservation.CarId), "Този автомобил в момента не се отдава под наем.");

        if (customer == null)
            ModelState.AddModelError(nameof(Reservation.CustomerId), "Изберете клиент.");

        // Проверка за застъпване с други (неотказани) резервации на същата кола
        if (car != null && datesOk && reservation.Status != ReservationRules.Cancelled)
        {
            var start = reservation.StartDate.Date;
            var end = reservation.EndDate.Date;

            bool busy = await _context.IsCarBusyAsync(reservation.CarId, start, end, reservation.Id);

            if (busy)
                ModelState.AddModelError(nameof(Reservation.CarId), "Автомобилът вече е резервиран за част от избраните дати.");
        }

        // Автоматично изчисляване на цената
        if (car != null && customer != null && datesOk)
        {
            reservation.TotalPrice = ReservationRules.CalculateTotal(
                car.PricePerDay, reservation.StartDate, reservation.EndDate, customer.DiscountPercent);
        }
    }

    private async Task PopulateListsAsync()
    {
        ViewData["Cars"] = await _context.Cars.AsNoTracking().OrderBy(c => c.Brand).ThenBy(c => c.Model).ToListAsync();
        ViewData["Customers"] = await _context.Customers.AsNoTracking().OrderBy(c => c.LastName).ThenBy(c => c.FirstName).ToListAsync();
    }
}
