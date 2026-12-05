using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using RentACar.Web.Data;
using RentACar.Web.Helpers;
using RentACar.Web.Models;

namespace RentACar.Web.Controllers;

public class CategoriesController : Controller
{
    private const int PageSize = 5;
    private readonly ApplicationDbContext _context;

    public CategoriesController(ApplicationDbContext context) => _context = context;

    // READ (всички). Търсене/сортиране/страниране – само за влезли потребители.
    public async Task<IActionResult> Index(string? searchName, int? minSeats, string? sortOrder, int? pageNumber)
    {
        IQueryable<Category> query = _context.Categories.Include(c => c.Cars).AsNoTracking();
        bool canFilter = User.Identity?.IsAuthenticated == true;

        if (!canFilter)
        {
            ViewData["Filters"] = new Dictionary<string, string>();
            return View(await PaginatedList<Category>.AllAsync(query.OrderBy(c => c.Name)));
        }

        // Критерий 1: име
        if (!string.IsNullOrWhiteSpace(searchName))
            query = query.Where(c => c.Name.Contains(searchName));

        // Критерий 2: минимален брой места
        if (minSeats.HasValue)
            query = query.Where(c => c.SeatsCount >= minSeats.Value);

        query = sortOrder switch
        {
            "name_desc" => query.OrderByDescending(c => c.Name),
            "seats" => query.OrderBy(c => c.SeatsCount),
            "seats_desc" => query.OrderByDescending(c => c.SeatsCount),
            "deposit" => query.OrderBy(c => c.DepositAmount),
            "deposit_desc" => query.OrderByDescending(c => c.DepositAmount),
            "created" => query.OrderBy(c => c.CreatedOn),
            "created_desc" => query.OrderByDescending(c => c.CreatedOn),
            _ => query.OrderBy(c => c.Name)
        };

        var filters = new Dictionary<string, string>();
        if (!string.IsNullOrWhiteSpace(searchName)) filters["searchName"] = searchName;
        if (minSeats.HasValue) filters["minSeats"] = minSeats.Value.ToString();

        ViewData["Filters"] = filters;
        ViewData["CurrentSort"] = sortOrder;

        return View(await PaginatedList<Category>.CreateAsync(query, pageNumber ?? 1, PageSize));
    }

    // READ – детайли
    public async Task<IActionResult> Details(int? id)
    {
        if (id == null) return NotFound();

        var category = await _context.Categories
            .Include(c => c.Cars)
            .AsNoTracking()
            .FirstOrDefaultAsync(c => c.Id == id);

        return category == null ? NotFound() : View(category);
    }

    // CREATE
    [Authorize(Roles = AppRoles.Admin)]
    public IActionResult Create() => View(new Category());

    [HttpPost]
    [ValidateAntiForgeryToken]
    [Authorize(Roles = AppRoles.Admin)]
    public async Task<IActionResult> Create([Bind("Name,Description,SeatsCount,DepositAmount,IsActive,CreatedOn")] Category category)
    {
        if (!ModelState.IsValid) return View(category);

        _context.Add(category);
        await _context.SaveChangesAsync();
        TempData["Success"] = $"Категорията „{category.Name}“ е създадена.";
        return RedirectToAction(nameof(Index));
    }

    // UPDATE
    [Authorize(Roles = AppRoles.Admin)]
    public async Task<IActionResult> Edit(int? id)
    {
        if (id == null) return NotFound();
        var category = await _context.Categories.FindAsync(id);
        return category == null ? NotFound() : View(category);
    }

    [HttpPost]
    [ValidateAntiForgeryToken]
    [Authorize(Roles = AppRoles.Admin)]
    public async Task<IActionResult> Edit(int id, [Bind("Id,Name,Description,SeatsCount,DepositAmount,IsActive,CreatedOn")] Category category)
    {
        if (id != category.Id) return NotFound();
        if (!ModelState.IsValid) return View(category);

        try
        {
            _context.Update(category);
            await _context.SaveChangesAsync();
        }
        catch (DbUpdateConcurrencyException)
        {
            if (!await _context.Categories.AnyAsync(c => c.Id == id)) return NotFound();
            throw;
        }

        TempData["Success"] = $"Категорията „{category.Name}“ е обновена.";
        return RedirectToAction(nameof(Index));
    }

    // DELETE
    [Authorize(Roles = AppRoles.Admin)]
    public async Task<IActionResult> Delete(int? id)
    {
        if (id == null) return NotFound();

        var category = await _context.Categories
            .Include(c => c.Cars)
            .AsNoTracking()
            .FirstOrDefaultAsync(c => c.Id == id);

        return category == null ? NotFound() : View(category);
    }

    [HttpPost, ActionName("Delete")]
    [ValidateAntiForgeryToken]
    [Authorize(Roles = AppRoles.Admin)]
    public async Task<IActionResult> DeleteConfirmed(int id)
    {
        var category = await _context.Categories.FindAsync(id);
        if (category == null) return NotFound();

        if (await _context.Cars.AnyAsync(c => c.CategoryId == id))
        {
            TempData["Error"] = "Категорията не може да бъде изтрита, защото има коли в нея.";
            return RedirectToAction(nameof(Index));
        }

        _context.Categories.Remove(category);
        await _context.SaveChangesAsync();
        TempData["Success"] = $"Категорията „{category.Name}“ е изтрита.";
        return RedirectToAction(nameof(Index));
    }
}
