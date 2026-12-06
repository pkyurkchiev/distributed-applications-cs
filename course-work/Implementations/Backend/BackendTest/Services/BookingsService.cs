using BackendTest.Models;
using BackendTest.Models.Requests;
using Microsoft.EntityFrameworkCore;

namespace BackendTest.Services;

public class BookingRuleException : Exception
{
    public int StatusCode { get; }
    public BookingRuleException(string message, int statusCode = 400) : base(message) => StatusCode = statusCode;
}

public class BookingsService
{
    private static readonly TimeZoneInfo Tz = TimeZoneInfo.FindSystemTimeZoneById("Europe/Sofia");
    private readonly record struct Slot(DateTime Start, DateTime End);

    private readonly BookingsSystemDbContext _db;
    public BookingsService(BookingsSystemDbContext db) => _db = db;

    public async Task<List<BookingDto>> GetBookings(GetBookingRequest request)
    {
        IQueryable<Booking> query = _db.Bookings.AsNoTracking();

        if (!string.IsNullOrWhiteSpace(request.roomName))
            query = query.Where(b => b.Room.Name == request.roomName);

        if (!string.IsNullOrWhiteSpace(request.status.ToString()))
        {
            string status = request.status.ToString().ToLowerInvariant();
            query = query.Where(b => b.Status == status);
        }

        if (request.startTime != null)
        {
            DateTimeOffset start = request.startTime.Value.ToUniversalTime();
            query = query.Where(b => b.EndsAt > start);
        }

        if (request.endTime != null)
        {
            DateTimeOffset end = request.endTime.Value.ToUniversalTime();
            query = query.Where(b => b.StartsAt < end);
        }

        return await query
            .OrderBy(b => b.StartsAt)
            .Select(b => new BookingDto
            {
                Id = b.Id,
                SeriesId = b.SeriesId,
                RoomNumber = b.Room.Name,
                StartsAt = b.StartsAt,
                EndsAt = b.EndsAt,
                CreatedAt = b.CreatedAt,
                Status = b.Status,
                Purpose = b.Purpose
            })
            .ToListAsync();
    }

    public Task<List<SeriesDto>> GetSeriesList() =>
        _db.BookingSeries.AsNoTracking()
            .OrderByDescending(s => s.CreatedAt)
            .Select(s => new SeriesDto
            {
                Id = s.Id,
                RoomId = s.RoomId,
                RoomNumber = s.Room.Name,
                CreatedBy = s.CreatedByNavigation.Username,
                Purpose = s.Purpose,
                RecurPattern = s.RecurPattern,
                StartsOn = s.StartsOn,
                StartTime = s.StartTime,
                EndTime = s.EndTime,
                Occurrences = s.Occurrences
            })
            .ToListAsync();

    public async Task<long> CreateSeries(CreateSeriesRequest req, long userId, bool isAdmin)
    {
        Room room = await GetUsableRoom(req.RoomId);
        List<Slot> slots = BuildSlots(req);

        if (slots[0].Start < DateTime.UtcNow)
            throw new BookingRuleException("Bookings can't start in the past.");

        await EnsureNoConflicts(room.Id, slots);

        string status = isAdmin || !room.RequiresApproval ? "confirmed" : "pending";

        BookingSeries series = NewSeries(req, userId, slots.Count);
        AddBookings(series, req, slots, userId, status);

        _db.BookingSeries.Add(series);
        await _db.SaveChangesAsync(); 
        return series.Id;
    }

    public async Task UpdateSeries(long id, CreateSeriesRequest req)
    {
        BookingSeries series = await _db.BookingSeries.Include(s => s.Bookings)
            .FirstOrDefaultAsync(s => s.Id == id)
            ?? throw new BookingRuleException("Series not found.", 404);

        Room room = await GetUsableRoom(req.RoomId);
        List<Slot> slots = BuildSlots(req);
        string status = series.Bookings.OrderBy(b => b.StartsAt).FirstOrDefault()?.Status ?? "confirmed";

        await using var tx = await _db.Database.BeginTransactionAsync();

        _db.Bookings.RemoveRange(series.Bookings);
        await _db.SaveChangesAsync();

        await EnsureNoConflicts(room.Id, slots); 

        series.RoomId = req.RoomId;
        series.Purpose = req.Purpose.Trim();
        series.RecurPattern = req.Recurrence.ToString();
        series.StartsOn = req.StartsOn;
        series.StartTime = req.StartTime;
        series.EndTime = req.EndTime;
        series.Occurrences = slots.Count;
        AddBookings(series, req, slots, series.CreatedBy, status);

        await _db.SaveChangesAsync();
        await tx.CommitAsync();
    }

    public async Task<bool> DeleteSeries(long id) =>
        await _db.BookingSeries.Where(s => s.Id == id).ExecuteDeleteAsync() > 0;

    public async Task<bool> DeleteBooking(long id)
    {
        Booking? booking = await _db.Bookings.FirstOrDefaultAsync(b => b.Id == id);
        if (booking is null) return false;

        long seriesId = booking.SeriesId;
        _db.Bookings.Remove(booking);
        await _db.SaveChangesAsync();

        int remaining = await _db.Bookings.CountAsync(b => b.SeriesId == seriesId);
        if (remaining == 0)
            await _db.BookingSeries.Where(s => s.Id == seriesId).ExecuteDeleteAsync();
        else
            await _db.BookingSeries.Where(s => s.Id == seriesId)
                .ExecuteUpdateAsync(s => s.SetProperty(x => x.Occurrences, remaining));
        return true;
    }

    public async Task<bool> SetSeriesStatus(long seriesId, string status) =>
        await _db.Bookings.Where(b => b.SeriesId == seriesId)
            .ExecuteUpdateAsync(b => b.SetProperty(x => x.Status, status)) > 0;

    public async Task<bool> SetBookingStatus(long id, string status) =>
        await _db.Bookings.Where(b => b.Id == id)
            .ExecuteUpdateAsync(b => b.SetProperty(x => x.Status, status)) > 0;

    private async Task<Room> GetUsableRoom(long roomId)
    {
        Room room = await _db.Rooms.FindAsync(roomId)
            ?? throw new BookingRuleException("Room not found.", 404);
        if (!room.IsActive)
            throw new BookingRuleException("This room is not active.", 409);
        return room;
    }

    private static List<Slot> BuildSlots(CreateSeriesRequest req)
    {
        int step = req.Recurrence switch
        {
            Recurrence.Daily => 1,
            Recurrence.Weekly => 7,
            Recurrence.Biweekly => 14,
            _ => 0
        };
        int count = req.Recurrence == Recurrence.Once ? 1 : req.Occurrences;

        var slots = new List<Slot>();
        for (int i = 0; i < count; i++)
        {
            DateOnly day = req.StartsOn.AddDays(i * step);
            slots.Add(new Slot(ToUtc(day, req.StartTime), ToUtc(day, req.EndTime)));
        }
        return slots;
    }

    private static DateTime ToUtc(DateOnly day, TimeOnly time)
    {
        DateTime local = day.ToDateTime(time, DateTimeKind.Unspecified);
        if (Tz.IsInvalidTime(local)) local = local.AddHours(1); 
        return TimeZoneInfo.ConvertTimeToUtc(local, Tz);
    }

    private async Task EnsureNoConflicts(long roomId, List<Slot> slots)
    {
        var clashes = new List<string>();
        foreach (Slot s in slots)
        {
            bool clash = await _db.Bookings.AnyAsync(b =>
                b.RoomId == roomId && b.Status != "cancelled" &&
                b.StartsAt < s.End && b.EndsAt > s.Start);
            if (clash)
                clashes.Add(TimeZoneInfo.ConvertTimeFromUtc(s.Start, Tz).ToString("dd MMM yyyy HH:mm"));
        }
        if (clashes.Count > 0)
            throw new BookingRuleException(
                "The room is already booked at: " + string.Join(", ", clashes) + ". Nothing was saved.", 409);
    }

    private static BookingSeries NewSeries(CreateSeriesRequest req, long userId, int count) => new()
    {
        CreatedBy = userId,
        RoomId = req.RoomId,
        Purpose = req.Purpose.Trim(),
        RecurPattern = req.Recurrence.ToString(),
        StartsOn = req.StartsOn,
        StartTime = req.StartTime,
        EndTime = req.EndTime,
        Occurrences = count
    };

    private static void AddBookings(BookingSeries series, CreateSeriesRequest req,
        List<Slot> slots, long userId, string status)
    {
        foreach (Slot s in slots)
            series.Bookings.Add(new Booking
            {
                RoomId = req.RoomId,
                UserId = userId,
                StartsAt = s.Start,
                EndsAt = s.End,
                Status = status,
                Purpose = req.Purpose.Trim()
            });
    }
}