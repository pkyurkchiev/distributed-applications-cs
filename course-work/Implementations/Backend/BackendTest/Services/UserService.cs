using BackendTest.Models;
using BackendTest.Models.Requests;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace BackendTest.Services;

public class UserRuleException : Exception
{
    public int StatusCode { get; }
    public UserRuleException(string message, int statusCode = 400) : base(message) => StatusCode = statusCode;
}

public class UsersService
{
    private readonly BookingsSystemDbContext _db;
    private readonly PasswordHasher<AppUser> _hasher = new();

    public UsersService(BookingsSystemDbContext db) => _db = db;

    public async Task<List<UserDto>> GetUsers(GetUsersRequest req)
    {
        IQueryable<AppUser> query = _db.AppUsers.AsNoTracking();

        if (!string.IsNullOrWhiteSpace(req.Username))
            query = query.Where(u => EF.Functions.ILike(u.Username, $"%{req.Username.Trim()}%"));

        if (!string.IsNullOrWhiteSpace(req.Email))
            query = query.Where(u => EF.Functions.ILike(u.Email, $"%{req.Email.Trim()}%"));

        if (!string.IsNullOrWhiteSpace(req.Role))
            query = query.Where(u => u.Role == req.Role);

        if (req.IsActive != null)
            query = query.Where(u => u.IsActive == req.IsActive);

        return await query
            .OrderBy(u => u.Username)
            .Select(u => new UserDto
            {
                Id = u.Id,
                Username = u.Username,
                Email = u.Email,
                FullName = u.FullName,
                Role = u.Role,
                IsActive = u.IsActive,
                CreatedAt = u.CreatedAt
            })
            .ToListAsync();
    }

    public async Task<UserDto> CreateUser(CreateUserRequest req)
    {
        string username = req.Username.Trim();
        string email = req.Email.Trim().ToLowerInvariant();
        await EnsureUnique(username, email, exceptId: null);

        var user = new AppUser
        {
            Username = username,
            Email = email,
            FullName = req.FullName.Trim(),
            Role = req.Role,
            IsActive = req.IsActive
        };
        user.PasswordHash = _hasher.HashPassword(user, req.Password);

        _db.AppUsers.Add(user);
        await _db.SaveChangesAsync();
        return ToDto(user);
    }

    public async Task<UserDto?> UpdateUser(long id, UpdateUserRequest req, long currentUserId)
    {
        AppUser? user = await _db.AppUsers.FirstOrDefaultAsync(u => u.Id == id);
        if (user is null) return null;

        bool losesAdmin = user.Role == "Admin" && user.IsActive && (req.Role != "Admin" || !req.IsActive);
        if (losesAdmin)
        {
            if (id == currentUserId)
                throw new UserRuleException("You can't remove your own Admin role or deactivate yourself.", 409);
            await EnsureAnotherAdminExists(id);
        }

        string username = req.Username.Trim();
        string email = req.Email.Trim().ToLowerInvariant();
        await EnsureUnique(username, email, exceptId: id);

        user.Username = username;
        user.Email = email;
        user.FullName = req.FullName.Trim();
        user.Role = req.Role;
        user.IsActive = req.IsActive;

        await _db.SaveChangesAsync();
        return ToDto(user);
    }

    public async Task<bool> DeleteUser(long id, long currentUserId)
    {
        AppUser? user = await _db.AppUsers.FirstOrDefaultAsync(u => u.Id == id);
        if (user is null) return false;

        if (id == currentUserId)
            throw new UserRuleException("You can't delete your own account.", 409);

        if (user.Role == "Admin" && user.IsActive)
            await EnsureAnotherAdminExists(id);

        _db.AppUsers.Remove(user);
        await _db.SaveChangesAsync(); 
        return true;
    }

    public async Task<bool> ResetPassword(long id, ResetPasswordRequest req)
    {
        AppUser? user = await _db.AppUsers.FirstOrDefaultAsync(u => u.Id == id);
        if (user is null) return false;

        user.PasswordHash = _hasher.HashPassword(user, req.Password);
        await _db.SaveChangesAsync();
        return true;
    }


    private async Task EnsureUnique(string username, string email, long? exceptId)
    {
        if (await _db.AppUsers.AnyAsync(u => u.Id != exceptId && u.Username.ToLower() == username.ToLower()))
            throw new UserRuleException("This username is already taken.", 409);
        if (await _db.AppUsers.AnyAsync(u => u.Id != exceptId && u.Email.ToLower() == email))
            throw new UserRuleException("This email is already used by another account.", 409);
    }

    private async Task EnsureAnotherAdminExists(long exceptId)
    {
        bool other = await _db.AppUsers.AnyAsync(u => u.Id != exceptId && u.Role == "Admin" && u.IsActive);
        if (!other)
            throw new UserRuleException("There must always be at least one active Admin.", 409);
    }

    private static UserDto ToDto(AppUser u) => new()
    {
        Id = u.Id,
        Username = u.Username,
        Email = u.Email,
        FullName = u.FullName,
        Role = u.Role,
        IsActive = u.IsActive,
        CreatedAt = u.CreatedAt
    };
}