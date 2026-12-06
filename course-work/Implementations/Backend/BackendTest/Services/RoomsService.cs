using BackendTest.Models;
using BackendTest.Models.Requests;
using Microsoft.EntityFrameworkCore;

namespace BackendTest.Services;

public class RoomsService
{
    private readonly BookingsSystemDbContext _db;

    public RoomsService(BookingsSystemDbContext db)
    {
        _db = db;
    }

    public async Task<List<Room>> GetRooms(GetRoomRequest request)
    {
        IQueryable<Room> query = _db.Rooms.AsQueryable();

        if (request.Name != null)
            query = query.Where(r => r.Name == request.Name);

        if (request.RoomType != null)
            query = query.Where(r => r.RoomType == request.RoomType.ToString());

        if (request.MinCapacity != null)
            query = query.Where(r => r.Capacity >= request.MinCapacity);

        if (request.MaxCapacity != null)
            query = query.Where(r => r.Capacity <= request.MaxCapacity);

        if (request.RequiresApproval != null)
            query = query.Where(r => r.RequiresApproval == request.RequiresApproval);

        if (request.IsActive != null)
            query = query.Where(r => r.IsActive == request.IsActive);

        return await query.ToListAsync();
    }

    public async Task<Room?> GetRoomById(long id)
    {
        return await _db.Rooms.FirstOrDefaultAsync(r => r.Id == id);
    }

    public async Task<Room> AddRoom(CreateRoomRequest request)
    {
        Room room = new Room
        {
            Name = request.Name,
            RoomType = request.RoomType.ToString(),
            Capacity = request.Capacity,
            RequiresApproval = request.RequiresApproval,
            IsActive = request.IsActive,
            Notes = request.Notes,
            AreaSqm = request.AreaSqm
        };

        _db.Rooms.Add(room);
        await _db.SaveChangesAsync();
        return room;
    }

    public async Task<Room?> UpdateRoom(long id, UpdateRoomRequest request)
    {
        Room? room = await _db.Rooms.FirstOrDefaultAsync(r => r.Id == id);
        if (room is null)
            return null;

        room.Name = request.Name;
        room.RoomType = request.RoomType.ToString();
        room.Capacity = request.Capacity;
        room.RequiresApproval = request.RequiresApproval;
        room.IsActive = request.IsActive;
        room.Notes = request.Notes;
        room.AreaSqm = request.AreaSqm;

        await _db.SaveChangesAsync();
        return room;
    }

    public async Task<bool> DeleteRoom(long id)
    {
        Room? room = await _db.Rooms.FirstOrDefaultAsync(r => r.Id == id);
        if (room is null)
            return false;

        _db.Rooms.Remove(room);
        await _db.SaveChangesAsync();
        return true;
    }
}