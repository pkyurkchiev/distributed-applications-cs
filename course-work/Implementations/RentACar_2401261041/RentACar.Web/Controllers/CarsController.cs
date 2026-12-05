using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Rendering;
using Microsoft.EntityFrameworkCore;
using RentACar.Web.Data;
using RentACar.Web.Helpers;
using RentACar.Web.Models;
using RentACar.Web.Services;

namespace RentACar.Web.Controllers;

public class CarsController : Controller
{
    private const int PageSize = 6;
    private const long MaxImageBytes = 5 * 1024 * 1024; // 5 MB
    private static readonly string[] AllowedExtensions = { ".jpg", ".jpeg", ".png", ".webp" };

    private readonly ApplicationDbContext _context;
    private readonly IWebHostEnvironment _env;

    public CarsController(ApplicationDbContext context, IWebHostEnvironment env)
    {
        _context = context;
        _env = env;
    }

    // READ – списък
    public async Task<IActionResult> Index(string? searchText, int? categoryId, string? sortOrder, int? pageNumber)
    {
        IQueryable<Car> query = _context.Cars.Include(c => c.Category).AsNoTracking();
        bool canFilter = User.Identity?.IsAuthenticated == true;

        ViewData["CategoryList"] = new SelectList(
            await _context.Categories.OrderBy(c => c.Name).ToListAsync(), "Id", "Name", categoryId);

        if (!canFilter)
        {
            ViewData["Filters"] = new Dictionary<string, string>();
            return View(await PaginatedList<Car>.AllAsync(query.OrderBy(c => c.Brand).ThenBy(c => c.Model)));
        }

        // Критерий 1: марка или модел
        if (!string.IsNullOrWhiteSpace(searchText))
            query = query.Where(c => c.Brand.Contains(searchText) || c.Model.Contains(searchText));

        // Критерий 2: категория
        if (categoryId.HasValue)
            query = query.Where(c => c.CategoryId == categoryId.Value);

        query = sortOrder switch
        {
            "brand_desc" => query.OrderByDescending(c => c.Brand).ThenByDescending(c => c.Model),
            "year" => query.OrderBy(c => c.Year),
            "year_desc" => query.OrderByDescending(c => c.Year),
            "price" => query.OrderBy(c => c.PricePerDay),
            "price_desc" => query.OrderByDescending(c => c.PricePerDay),
            "mileage" => query.OrderBy(c => c.Mileage),
            "mileage_desc" => query.OrderByDescending(c => c.Mileage),
            _ => query.OrderBy(c => c.Brand).ThenBy(c => c.Model)
        };

        var filters = new Dictionary<string, string>();
        if (!string.IsNullOrWhiteSpace(searchText)) filters["searchText"] = searchText;
        if (categoryId.HasValue) filters["categoryId"] = categoryId.Value.ToString();

        ViewData["Filters"] = filters;
        ViewData["CurrentSort"] = sortOrder;

        return View(await PaginatedList<Car>.CreateAsync(query, pageNumber ?? 1, PageSize));
    }

    // READ – детайли
    public async Task<IActionResult> Details(int? id)
    {
        if (id == null) return NotFound();

        var car = await _context.Cars
            .Include(c => c.Category)
            .Include(c => c.Reservations).ThenInclude(r => r.Customer)
            .AsNoTracking()
            .FirstOrDefaultAsync(c => c.Id == id);

        return car == null ? NotFound() : View(car);
    }

    // CREATE
    [Authorize(Roles = AppRoles.Admin)]
    public async Task<IActionResult> Create()
    {
        var car = new Car { Year = DateTime.Today.Year, RegistrationDate = DateTime.Today };
        await PopulateListsAsync(car);
        return View(car);
    }

    [HttpPost]
    [ValidateAntiForgeryToken]
    [Authorize(Roles = AppRoles.Admin)]
    public async Task<IActionResult> Create(
        [Bind("Brand,Model,Year,PricePerDay,Mileage,FuelType,IsAvailable,RegistrationDate,CategoryId")] Car car,
        IFormFile? imageFile)
    {
        ValidateImage(imageFile);

        if (!ModelState.IsValid)
        {
            await PopulateListsAsync(car);
            return View(car);
        }

        car.ImagePath = await SaveImageAsync(imageFile);
        _context.Add(car);
        await _context.SaveChangesAsync();

        TempData["Success"] = $"Автомобилът {car.Brand} {car.Model} е добавен.";
        return RedirectToAction(nameof(Index));
    }

    // UPDATE
    [Authorize(Roles = AppRoles.Admin)]
    public async Task<IActionResult> Edit(int? id)
    {
        if (id == null) return NotFound();
        var car = await _context.Cars.FindAsync(id);
        if (car == null) return NotFound();

        await PopulateListsAsync(car);
        return View(car);
    }

    [HttpPost]
    [ValidateAntiForgeryToken]
    [Authorize(Roles = AppRoles.Admin)]
    public async Task<IActionResult> Edit(
        int id,
        [Bind("Id,Brand,Model,Year,PricePerDay,Mileage,FuelType,IsAvailable,RegistrationDate,CategoryId")] Car input,
        IFormFile? imageFile,
        bool removeImage = false)
    {
        if (id != input.Id) return NotFound();

        var car = await _context.Cars.FindAsync(id);
        if (car == null) return NotFound();

        ValidateImage(imageFile);

        if (!ModelState.IsValid)
        {
            input.ImagePath = car.ImagePath;
            await PopulateListsAsync(input);
            return View(input);
        }

        // Копираме разрешените полета в записа от базата
        car.Brand = input.Brand;
        car.Model = input.Model;
        car.Year = input.Year;
        car.PricePerDay = input.PricePerDay;
        car.Mileage = input.Mileage;
        car.FuelType = input.FuelType;
        car.IsAvailable = input.IsAvailable;
        car.RegistrationDate = input.RegistrationDate;
        car.CategoryId = input.CategoryId;

        if (imageFile != null && imageFile.Length > 0)
        {
            DeleteImageFile(car.ImagePath);
            car.ImagePath = await SaveImageAsync(imageFile);
        }
        else if (removeImage)
        {
            DeleteImageFile(car.ImagePath);
            car.ImagePath = null;
        }

        await _context.SaveChangesAsync();
        TempData["Success"] = $"Автомобилът {car.Brand} {car.Model} е обновен.";
        return RedirectToAction(nameof(Index));
    }

    // DELETE
    [Authorize(Roles = AppRoles.Admin)]
    public async Task<IActionResult> Delete(int? id)
    {
        if (id == null) return NotFound();

        var car = await _context.Cars
            .Include(c => c.Category)
            .Include(c => c.Reservations)
            .AsNoTracking()
            .FirstOrDefaultAsync(c => c.Id == id);

        return car == null ? NotFound() : View(car);
    }

    [HttpPost, ActionName("Delete")]
    [ValidateAntiForgeryToken]
    [Authorize(Roles = AppRoles.Admin)]
    public async Task<IActionResult> DeleteConfirmed(int id)
    {
        var car = await _context.Cars.FindAsync(id);
        if (car == null) return NotFound();

        if (await _context.Reservations.AnyAsync(r => r.CarId == id))
        {
            TempData["Error"] = "Автомобилът не може да бъде изтрит, защото има резервации.";
            return RedirectToAction(nameof(Index));
        }

        DeleteImageFile(car.ImagePath);
        _context.Cars.Remove(car);
        await _context.SaveChangesAsync();

        TempData["Success"] = $"Автомобилът {car.Brand} {car.Model} е изтрит.";
        return RedirectToAction(nameof(Index));
    }

    // ---------- Помощни методи ----------

    private async Task PopulateListsAsync(Car car)
    {
        ViewData["CategoryList"] = new SelectList(
            await _context.Categories.OrderBy(c => c.Name).ToListAsync(), "Id", "Name", car.CategoryId);
        ViewData["FuelTypes"] = new SelectList(ReservationRules.FuelTypes, car.FuelType);
    }

    private void ValidateImage(IFormFile? file)
    {
        if (file == null || file.Length == 0) return;

        var ext = Path.GetExtension(file.FileName).ToLowerInvariant();
        if (!AllowedExtensions.Contains(ext))
            ModelState.AddModelError("imageFile", "Позволени са само .jpg, .jpeg, .png и .webp файлове.");
        if (file.Length > MaxImageBytes)
            ModelState.AddModelError("imageFile", "Снимката трябва да е до 5 MB.");
    }

    private async Task<string?> SaveImageAsync(IFormFile? file)
    {
        if (file == null || file.Length == 0) return null;

        var folder = Path.Combine(_env.WebRootPath, "uploads", "cars");
        Directory.CreateDirectory(folder);

        var fileName = $"{Guid.NewGuid()}{Path.GetExtension(file.FileName).ToLowerInvariant()}";
        await using (var stream = System.IO.File.Create(Path.Combine(folder, fileName)))
        {
            await file.CopyToAsync(stream);
        }

        return $"/uploads/cars/{fileName}";
    }

    private void DeleteImageFile(string? imagePath)
    {
        if (string.IsNullOrEmpty(imagePath)) return;

        var fullPath = Path.Combine(_env.WebRootPath, imagePath.TrimStart('/').Replace('/', Path.DirectorySeparatorChar));
        if (System.IO.File.Exists(fullPath))
            System.IO.File.Delete(fullPath);
    }
}
