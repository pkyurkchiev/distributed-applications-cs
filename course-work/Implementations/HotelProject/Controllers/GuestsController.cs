
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using HotelProject.Models;
using HotelProject.Data;

[Authorize]
public class GuestsController : Controller
{
    private readonly ApplicationDbContext _context;

    public GuestsController(ApplicationDbContext context)
    {
        _context = context;
    }

    // GET: GUESTS
    [AllowAnonymous]
    public async Task<IActionResult> Index(string? name, string? email, string? sortOrder, int page = 1)
    {
        const int pageSize = 5;
        var query = _context.Guests.AsQueryable();
        bool loggedIn = User.Identity?.IsAuthenticated == true;

        if (loggedIn)
        {
            if (!string.IsNullOrWhiteSpace(name))
                query = query.Where(g => g.FirstName.Contains(name) || g.LastName.Contains(name));
            if (!string.IsNullOrWhiteSpace(email))
                query = query.Where(g => g.Email.Contains(email));
        }

        query = (loggedIn ? sortOrder : null) switch
        {
            "name_desc" => query.OrderByDescending(g => g.LastName),
            "email" => query.OrderBy(g => g.Email),
            "email_desc" => query.OrderByDescending(g => g.Email),
            "points" => query.OrderBy(g => g.LoyalPoints),
            "points_desc" => query.OrderByDescending(g => g.LoyalPoints),
            _ => query.OrderBy(g => g.LastName)
        };

        int total = await query.CountAsync();
        int totalPages = (int)Math.Ceiling(total / (double)pageSize);
        page = Math.Clamp(page, 1, Math.Max(totalPages, 1));

        if (loggedIn)
            query = query.Skip((page - 1) * pageSize).Take(pageSize);

        ViewBag.Name = name;
        ViewBag.Email = email;
        ViewBag.SortOrder = sortOrder;
        ViewBag.Page = page;
        ViewBag.TotalPages = loggedIn ? totalPages : 1;
        ViewBag.NameSort = sortOrder == "name_desc" ? "name" : "name_desc";
        ViewBag.EmailSort = sortOrder == "email" ? "email_desc" : "email";
        ViewBag.PointsSort = sortOrder == "points" ? "points_desc" : "points";

        return View(await query.ToListAsync());
    }

    // GET: GUESTS/Details/5
    [Authorize]
    public async Task<IActionResult> Details(int? id)
    {
        if (id == null)
        {
            return NotFound();
        }

        var guest = await _context.Guests
            .FirstOrDefaultAsync(m => m.Id == id);
        if (guest == null)
        {
            return NotFound();
        }

        return View(guest);
    }

    // GET: GUESTS/Create
    public IActionResult Create()
    {
        return View();
    }

    // POST: GUESTS/Create
    // To protect from overposting attacks, enable the specific properties you want to bind to.
    // For more details, see http://go.microsoft.com/fwlink/?LinkId=317598.
    [HttpPost]
    [ValidateAntiForgeryToken]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Create([Bind("Id,FirstName,LastName,Email,Phone,BirthDate,LoyalPoints,IsVip")] Guest guest)
    {
        if (ModelState.IsValid)
        {
            _context.Add(guest);
            await _context.SaveChangesAsync();
            return RedirectToAction(nameof(Index));
        }
        return View(guest);
    }

    // GET: GUESTS/Edit/5
    public async Task<IActionResult> Edit(int? id)
    {
        if (id == null)
        {
            return NotFound();
        }

        var guest = await _context.Guests.FindAsync(id);
        if (guest == null)
        {
            return NotFound();
        }
        return View(guest);
    }

    // POST: GUESTS/Edit/5
    // To protect from overposting attacks, enable the specific properties you want to bind to.
    // For more details, see http://go.microsoft.com/fwlink/?LinkId=317598.
    [HttpPost]
    [ValidateAntiForgeryToken]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Edit(int? id, [Bind("Id,FirstName,LastName,Email,Phone,BirthDate,LoyalPoints,IsVip")] Guest guest)
    {
        if (id != guest.Id)
        {
            return NotFound();
        }

        if (ModelState.IsValid)
        {
            try
            {
                _context.Update(guest);
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateConcurrencyException)
            {
                if (!GuestExists(guest.Id))
                {
                    return NotFound();
                }
                else
                {
                    throw;
                }
            }
            return RedirectToAction(nameof(Index));
        }
        return View(guest);
    }

    // GET: GUESTS/Delete/5
    public async Task<IActionResult> Delete(int? id)
    {
        if (id == null)
        {
            return NotFound();
        }

        var guest = await _context.Guests
            .FirstOrDefaultAsync(m => m.Id == id);
        if (guest == null)
        {
            return NotFound();
        }

        return View(guest);
    }

    // POST: GUESTS/Delete/5
    [HttpPost, ActionName("Delete")]
    [ValidateAntiForgeryToken]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> DeleteConfirmed(int? id)
    {
        var guest = await _context.Guests.FindAsync(id);
        if (guest != null)
        {
            if (await _context.Reservations.AnyAsync(g => g.GuestId == id))
            {
                TempData["Error"] = "Гостът има резервации и не може да бъде изтрит.";
                return RedirectToAction(nameof(Index));
            }
            _context.Guests.Remove(guest);
            await _context.SaveChangesAsync();
        }
        return RedirectToAction(nameof(Index));
    }

    private bool GuestExists(int? id)
    {
        return _context.Guests.Any(e => e.Id == id);
    }
}
