
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using HotelProject.Models;
using Microsoft.AspNetCore.Mvc.Rendering;
using HotelProject.Data;

[Authorize]
public class ReservationsController : Controller
{
    private readonly ApplicationDbContext _context;

    public ReservationsController(ApplicationDbContext context)
    {
        _context = context;
    }

    // GET: RESERVATIONS
    [AllowAnonymous]
    public async Task<IActionResult> Index(string? guest, string? room, string? sortOrder, int page = 1)
    {
        const int pageSize = 5;
        var query = _context.Reservations
            .Include(r => r.Room)
            .Include(r => r.Guest)
            .AsQueryable();
        bool loggedIn = User.Identity?.IsAuthenticated == true;

        if (loggedIn)
        {
            if (!string.IsNullOrWhiteSpace(guest))
                query = query.Where(r => r.Guest!.FirstName.Contains(guest) || r.Guest.LastName.Contains(guest));
            if (!string.IsNullOrWhiteSpace(room))
                query = query.Where(r => r.Room!.Number.Contains(room));
        }

        query = (loggedIn ? sortOrder : null) switch
        {
            "checkin_desc" => query.OrderByDescending(r => r.CheckIn),
            "price" => query.OrderBy(r => r.TotalPrice),
            "price_desc" => query.OrderByDescending(r => r.TotalPrice),
            "room" => query.OrderBy(r => r.Room!.Number),
            "room_desc" => query.OrderByDescending(r => r.Room!.Number),
            _ => query.OrderBy(r => r.CheckIn)
        };

        int total = await query.CountAsync();
        int totalPages = (int)Math.Ceiling(total / (double)pageSize);
        page = Math.Clamp(page, 1, Math.Max(totalPages, 1));

        if (loggedIn)
            query = query.Skip((page - 1) * pageSize).Take(pageSize);

        ViewBag.Guest = guest;
        ViewBag.Room = room;
        ViewBag.SortOrder = sortOrder;
        ViewBag.Page = page;
        ViewBag.TotalPages = loggedIn ? totalPages : 1;
        ViewBag.CheckInSort = sortOrder == "checkin_desc" ? "checkin" : "checkin_desc";
        ViewBag.PriceSort = sortOrder == "price" ? "price_desc" : "price";
        ViewBag.RoomSort = sortOrder == "room" ? "room_desc" : "room";

        return View(await query.ToListAsync());
    }

    // GET: RESERVATIONS/Details/5
    [Authorize]
    public async Task<IActionResult> Details(int? id)
    {
        if (id == null)
        {
            return NotFound();
        }

        var reservation = await _context.Reservations
            .Include(r => r.Room)
            .Include(r => r.Guest)
            .FirstOrDefaultAsync(m => m.Id == id);
        if (reservation == null)
        {
            return NotFound();
        }

        return View(reservation);
    }

    // GET: RESERVATIONS/Create
    [Authorize(Roles = "Admin")]
    private async Task LoadLists(int? roomId = null, int? guestId = null)
    {
        ViewBag.RoomId = new SelectList(
            await _context.Rooms.OrderBy(r => r.Number)
                .Select(r => new { r.Id, Name = r.Number + " - " + r.Type }).ToListAsync(),
            "Id", "Name", roomId);
        ViewBag.GuestId = new SelectList(
            await _context.Guests.OrderBy(g => g.LastName)
                .Select(g => new { g.Id, Name = g.FirstName + " " + g.LastName }).ToListAsync(),
            "Id", "Name", guestId);
    }

    private async Task<bool> PrepareAsync(Reservation r)
    {
        if (!ModelState.IsValid) return false;

        var room = await _context.Rooms.FindAsync(r.RoomId);
        if (room == null)
        {
            ModelState.AddModelError(nameof(r.RoomId), "Room not found.");
            return false;
        }

        bool overlap = await _context.Reservations.AnyAsync(x =>
            x.RoomId == r.RoomId && x.Id != r.Id &&
            x.CheckIn < r.CheckOut && x.CheckOut > r.CheckIn);
        if (overlap)
        {
            ModelState.AddModelError(nameof(r.RoomId), "Room is already booked for these dates.");
            return false;
        }

        r.TotalPrice = room.PricePerNight * (r.CheckOut.Date - r.CheckIn.Date).Days;
        return true;
    }

    private const int PointsPerNight = 10;

    private static int Points(Reservation r) =>
    r.isPaid ? (r.CheckOut.Date - r.CheckIn.Date).Days * PointsPerNight : 0;

    private async Task AddPointsAsync(int guestId, int delta)
    {
        var g = await _context.Guests.FindAsync(guestId);
        if (g != null) g.LoyalPoints = Math.Max(0, g.LoyalPoints + delta);
    }

    public async Task<IActionResult> Create()
    {
        await LoadLists();
        return View();
    }

    [HttpPost, ValidateAntiForgeryToken]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Create([Bind("RoomId,GuestId,CheckIn,CheckOut,isPaid,Notes")] Reservation reservation)
    {
        if (await PrepareAsync(reservation))
        {
            _context.Add(reservation);
            await AddPointsAsync(reservation.GuestId, Points(reservation));
            await _context.SaveChangesAsync();
            return RedirectToAction(nameof(Index));
        }
        await LoadLists(reservation.RoomId, reservation.GuestId);
        return View(reservation);
    }

    public async Task<IActionResult> Edit(int? id)
    {
        if (id == null) return NotFound();
        var reservation = await _context.Reservations.FindAsync(id);
        if (reservation == null) return NotFound();
        await LoadLists(reservation.RoomId, reservation.GuestId);
        return View(reservation);
    }

    [HttpPost, ValidateAntiForgeryToken]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Edit(int? id, [Bind("Id,RoomId,GuestId,CheckIn,CheckOut,isPaid,Notes")] Reservation reservation)
    {
        if (id != reservation.Id) return NotFound();
        if (await PrepareAsync(reservation))
        {
            var old = await _context.Reservations.AsNoTracking().FirstOrDefaultAsync(x => x.Id == id);
            if (old == null) return NotFound();
            await AddPointsAsync(old.GuestId, -Points(old));
            await AddPointsAsync(reservation.GuestId, Points(reservation));
            _context.Update(reservation);
            await _context.SaveChangesAsync();
            return RedirectToAction(nameof(Index));
        }
        await LoadLists(reservation.RoomId, reservation.GuestId);
        return View(reservation);
    }

    // GET: RESERVATIONS/Delete/5
    public async Task<IActionResult> Delete(int? id)
    {
        if (id == null)
        {
            return NotFound();
        }

        var reservation = await _context.Reservations
            .Include(r => r.Room)
            .Include(r => r.Guest)
            .FirstOrDefaultAsync(m => m.Id == id);
        if (reservation == null)
        {
            return NotFound();
        }

        return View(reservation);
    }

    // POST: RESERVATIONS/Delete/5
    [HttpPost, ActionName("Delete")]
    [ValidateAntiForgeryToken]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> DeleteConfirmed(int? id)
    {
        var reservation = await _context.Reservations.FindAsync(id);
        if (reservation != null)
        {
            await AddPointsAsync(reservation.GuestId, -Points(reservation));
            _context.Reservations.Remove(reservation);
        }
        await _context.SaveChangesAsync();
        return RedirectToAction(nameof(Index));
    }

    private bool ReservationExists(int? id)
    {
        return _context.Reservations.Any(e => e.Id == id);
    }
}
