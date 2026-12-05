using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using RentACar.Web.Data;
using RentACar.Web.Helpers;
using RentACar.Web.Models;

namespace RentACar.Web.Controllers;

public class CustomersController : Controller
{
    private const int PageSize = 5;
    private readonly ApplicationDbContext _context;

    public CustomersController(ApplicationDbContext context) => _context = context;

    // READ – списък
    public async Task<IActionResult> Index(string? searchName, string? searchEmail, string? sortOrder, int? pageNumber)
    {
        IQueryable<Customer> query = _context.Customers.AsNoTracking();
        bool canFilter = User.Identity?.IsAuthenticated == true;

        if (!canFilter)
        {
            ViewData["Filters"] = new Dictionary<string, string>();
            return View(await PaginatedList<Customer>.AllAsync(query.OrderBy(c => c.LastName).ThenBy(c => c.FirstName)));
        }

        // Критерий 1: име или фамилия
        if (!string.IsNullOrWhiteSpace(searchName))
            query = query.Where(c => c.FirstName.Contains(searchName) || c.LastName.Contains(searchName));

        // Критерий 2: имейл
        if (!string.IsNullOrWhiteSpace(searchEmail))
            query = query.Where(c => c.Email.Contains(searchEmail));

        query = sortOrder switch
        {
            "name_desc" => query.OrderByDescending(c => c.LastName).ThenByDescending(c => c.FirstName),
            "email" => query.OrderBy(c => c.Email),
            "email_desc" => query.OrderByDescending(c => c.Email),
            "experience" => query.OrderBy(c => c.DrivingExperienceYears),
            "experience_desc" => query.OrderByDescending(c => c.DrivingExperienceYears),
            "discount" => query.OrderBy(c => c.DiscountPercent),
            "discount_desc" => query.OrderByDescending(c => c.DiscountPercent),
            "birth" => query.OrderBy(c => c.BirthDate),
            "birth_desc" => query.OrderByDescending(c => c.BirthDate),
            _ => query.OrderBy(c => c.LastName).ThenBy(c => c.FirstName)
        };

        var filters = new Dictionary<string, string>();
        if (!string.IsNullOrWhiteSpace(searchName)) filters["searchName"] = searchName;
        if (!string.IsNullOrWhiteSpace(searchEmail)) filters["searchEmail"] = searchEmail;

        ViewData["Filters"] = filters;
        ViewData["CurrentSort"] = sortOrder;

        return View(await PaginatedList<Customer>.CreateAsync(query, pageNumber ?? 1, PageSize));
    }

    // READ – детайли
    public async Task<IActionResult> Details(int? id)
    {
        if (id == null) return NotFound();

        var customer = await _context.Customers
            .Include(c => c.Reservations).ThenInclude(r => r.Car)
            .AsNoTracking()
            .FirstOrDefaultAsync(c => c.Id == id);

        return customer == null ? NotFound() : View(customer);
    }

    // CREATE
    [Authorize(Roles = AppRoles.Admin)]
    public IActionResult Create() => View(new Customer());

    [HttpPost]
    [ValidateAntiForgeryToken]
    [Authorize(Roles = AppRoles.Admin)]
    public async Task<IActionResult> Create([Bind("FirstName,LastName,Email,Phone,BirthDate,DrivingExperienceYears,DiscountPercent,IsVip")] Customer customer)
    {
        await ValidateEmailUniqueAsync(customer);
        if (!ModelState.IsValid) return View(customer);

        _context.Add(customer);
        await _context.SaveChangesAsync();
        TempData["Success"] = $"Клиентът {customer.FullName} е добавен.";
        return RedirectToAction(nameof(Index));
    }

    // UPDATE
    [Authorize(Roles = AppRoles.Admin)]
    public async Task<IActionResult> Edit(int? id)
    {
        if (id == null) return NotFound();
        var customer = await _context.Customers.FindAsync(id);
        return customer == null ? NotFound() : View(customer);
    }

    [HttpPost]
    [ValidateAntiForgeryToken]
    [Authorize(Roles = AppRoles.Admin)]
    public async Task<IActionResult> Edit(int id, [Bind("Id,FirstName,LastName,Email,Phone,BirthDate,DrivingExperienceYears,DiscountPercent,IsVip")] Customer customer)
    {
        if (id != customer.Id) return NotFound();

        await ValidateEmailUniqueAsync(customer);
        if (!ModelState.IsValid) return View(customer);

        // Зареждаме записа от базата и сменяме само полетата от формата,
        // за да не изгубим връзката с потребителския профил (UserId).
        var existing = await _context.Customers.FindAsync(id);
        if (existing == null) return NotFound();

        existing.FirstName = customer.FirstName;
        existing.LastName = customer.LastName;
        existing.Email = customer.Email;
        existing.Phone = customer.Phone;
        existing.BirthDate = customer.BirthDate;
        existing.DrivingExperienceYears = customer.DrivingExperienceYears;
        existing.DiscountPercent = customer.DiscountPercent;
        existing.IsVip = customer.IsVip;

        await _context.SaveChangesAsync();

        TempData["Success"] = $"Клиентът {customer.FullName} е обновен.";
        return RedirectToAction(nameof(Index));
    }

    // DELETE
    [Authorize(Roles = AppRoles.Admin)]
    public async Task<IActionResult> Delete(int? id)
    {
        if (id == null) return NotFound();

        var customer = await _context.Customers
            .Include(c => c.Reservations)
            .AsNoTracking()
            .FirstOrDefaultAsync(c => c.Id == id);

        return customer == null ? NotFound() : View(customer);
    }

    [HttpPost, ActionName("Delete")]
    [ValidateAntiForgeryToken]
    [Authorize(Roles = AppRoles.Admin)]
    public async Task<IActionResult> DeleteConfirmed(int id)
    {
        var customer = await _context.Customers.FindAsync(id);
        if (customer == null) return NotFound();

        if (await _context.Reservations.AnyAsync(r => r.CustomerId == id))
        {
            TempData["Error"] = "Клиентът не може да бъде изтрит, защото има резервации.";
            return RedirectToAction(nameof(Index));
        }

        _context.Customers.Remove(customer);
        await _context.SaveChangesAsync();
        TempData["Success"] = $"Клиентът {customer.FullName} е изтрит.";
        return RedirectToAction(nameof(Index));
    }

    private async Task ValidateEmailUniqueAsync(Customer customer)
    {
        if (string.IsNullOrWhiteSpace(customer.Email)) return;

        bool exists = await _context.Customers.AnyAsync(c => c.Email == customer.Email && c.Id != customer.Id);
        if (exists)
            ModelState.AddModelError(nameof(Customer.Email), "Вече има клиент с този имейл.");
    }
}
