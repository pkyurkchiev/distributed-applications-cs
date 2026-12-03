
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using HotelProject.Models;
using HotelProject.Data;
using Microsoft.AspNetCore.Authorization;

[Authorize(Roles ="Admin")]
public class RoomsController : Controller
{
    private readonly ApplicationDbContext _context;

    public RoomsController(ApplicationDbContext context)
    {
        _context = context;
    }

    // GET: ROOMS
    [AllowAnonymous]
    public async Task<IActionResult> Index(string? search, string? type, string? sortOrder, int page = 1)
    {
        const int pageSize = 5;
        var query = _context.Rooms.AsQueryable();
        bool loggedIn = User.Identity?.IsAuthenticated == true;

        if (loggedIn)
        {
            if (!string.IsNullOrWhiteSpace(search))
                query = query.Where(r => r.Number.Contains(search));
            if (!string.IsNullOrWhiteSpace(type))
                query = query.Where(r => r.Type.Contains(type));
        }

        query = (loggedIn ? sortOrder : null) switch
        {
            "number_desc" => query.OrderByDescending(r => r.Number),
            "price" => query.OrderBy(r => r.PricePerNight),
            "price_desc" => query.OrderByDescending(r => r.PricePerNight),
            "capacity" => query.OrderBy(r => r.Capacity),
            "capacity_desc" => query.OrderByDescending(r => r.Capacity),
            _ => query.OrderBy(r => r.Number)
        };

        int total = await query.CountAsync();
        int totalPages = (int)Math.Ceiling(total / (double)pageSize);
        page = Math.Clamp(page, 1, Math.Max(totalPages, 1));

        if (loggedIn)
            query = query.Skip((page - 1) * pageSize).Take(pageSize);

        ViewBag.Search = search;
        ViewBag.Type = type;
        ViewBag.SortOrder = sortOrder;
        ViewBag.Page = page;
        ViewBag.TotalPages = loggedIn ? totalPages : 1;
        ViewBag.NumberSort = sortOrder == "number" || sortOrder == null ? "number_desc" : "number";
        ViewBag.PriceSort = sortOrder == "price" ? "price_desc" : "price";
        ViewBag.CapacitySort = sortOrder == "capacity" ? "capacity_desc" : "capacity";

        return View(await query.ToListAsync());
    }

    // GET: ROOMS/Details/5
    [AllowAnonymous]
    public async Task<IActionResult> Details(int? id)
    {
        if (id == null)
        {
            return NotFound();
        }

        var room = await _context.Rooms
            .FirstOrDefaultAsync(m => m.Id == id);
        if (room == null)
        {
            return NotFound();
        }

        return View(room);
    }

    // GET: ROOMS/Create
    public IActionResult Create()
    {
        return View();
    }

    // POST: ROOMS/Create
    // To protect from overposting attacks, enable the specific properties you want to bind to.
    // For more details, see http://go.microsoft.com/fwlink/?LinkId=317598.
    [HttpPost]
    [ValidateAntiForgeryToken]
    public async Task<IActionResult> Create([Bind("Id,Number,Type,Capacity,PricePerNight,HasBalcony,LastRenovated")] Room room)
    {
        if (ModelState.IsValid)
        {
            _context.Add(room);
            await _context.SaveChangesAsync();
            return RedirectToAction(nameof(Index));
        }
        return View(room);
    }

    // GET: ROOMS/Edit/5
    public async Task<IActionResult> Edit(int? id)
    {
        if (id == null)
        {
            return NotFound();
        }

        var room = await _context.Rooms.FindAsync(id);
        if (room == null)
        {
            return NotFound();
        }
        return View(room);
    }

    // POST: ROOMS/Edit/5
    // To protect from overposting attacks, enable the specific properties you want to bind to.
    // For more details, see http://go.microsoft.com/fwlink/?LinkId=317598.
    [HttpPost]
    [ValidateAntiForgeryToken]
    public async Task<IActionResult> Edit(int? id, [Bind("Id,Number,Type,Capacity,PricePerNight,HasBalcony,LastRenovated")] Room room)
    {
        if (id != room.Id)
        {
            return NotFound();
        }

        if (ModelState.IsValid)
        {
            try
            {
                _context.Update(room);
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateConcurrencyException)
            {
                if (!RoomExists(room.Id))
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
        return View(room);
    }

    // GET: ROOMS/Delete/5
    public async Task<IActionResult> Delete(int? id)
    {
        if (id == null)
        {
            return NotFound();
        }

        var room = await _context.Rooms
            .FirstOrDefaultAsync(m => m.Id == id);
        if (room == null)
        {
            return NotFound();
        }

        return View(room);
    }

    // POST: ROOMS/Delete/5
    [HttpPost, ActionName("Delete")]
    [ValidateAntiForgeryToken]
    public async Task<IActionResult> DeleteConfirmed(int? id)
    {
        var room = await _context.Rooms.FindAsync(id);
        if (room != null)
        {
            if (await _context.Reservations.AnyAsync(r => r.RoomId == id))
            {
                TempData["Error"] = "Стаята има резервации и не може да бъде изтрита.";
                return RedirectToAction(nameof(Index));
            }
            _context.Rooms.Remove(room);
            await _context.SaveChangesAsync();
        }
        return RedirectToAction(nameof(Index));
    }

    private bool RoomExists(int? id)
    {
        return _context.Rooms.Any(e => e.Id == id);
    }
}
