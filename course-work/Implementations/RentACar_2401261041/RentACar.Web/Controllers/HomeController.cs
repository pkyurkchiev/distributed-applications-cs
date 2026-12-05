using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using RentACar.Web.Data;

namespace RentACar.Web.Controllers;

public class HomeController : Controller
{
    private readonly ApplicationDbContext _context;

    public HomeController(ApplicationDbContext context) => _context = context;

    public async Task<IActionResult> Index()
    {
        ViewData["CategoriesCount"] = await _context.Categories.CountAsync();
        ViewData["CarsCount"] = await _context.Cars.CountAsync();
        ViewData["AvailableCount"] = await _context.Cars.CountAsync(c => c.IsAvailable);
        ViewData["CustomersCount"] = await _context.Customers.CountAsync();
        ViewData["ReservationsCount"] = await _context.Reservations.CountAsync();

        var featured = await _context.Cars
            .Include(c => c.Category)
            .Where(c => c.IsAvailable)
            .OrderBy(c => c.PricePerDay)
            .Take(6)
            .AsNoTracking()
            .ToListAsync();

        return View(featured);
    }

    public IActionResult Error() => View();
}
