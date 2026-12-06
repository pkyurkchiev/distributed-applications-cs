using BackendTest.Models;
using Microsoft.EntityFrameworkCore;
using Npgsql;
using LoginRequest = BackendTest.Models.DTOs.User.LoginRequest;
using RegisterRequest = BackendTest.Models.DTOs.User.RegisterRequest;

namespace BackendTest.Services;

public class AuthService
{
    private BookingsSystemDbContext _db;
    private PasswordService _passwordService;
    public AuthService(BookingsSystemDbContext db, PasswordService passwordService)
    {
        _db = db;
        _passwordService = passwordService;
    }

    public async Task<AppUser?> Register(RegisterRequest request)
    {
        if (await _db.AppUsers.AnyAsync(u => u.Username == request.Username))
            return null;   

        var user = new AppUser
        {
            Username = request.Username,
            Email = request.Email,
            FullName = string.IsNullOrWhiteSpace(request.FullName)
                ? request.Username
                : request.FullName,
            Role = UserRole.Student.ToString(),           
            CreatedAt = DateTime.UtcNow,
        };
        user.PasswordHash = _passwordService.Hash(user, request.Password);

        _db.AppUsers.Add(user);
        try
        {
            await _db.SaveChangesAsync();
        }
        catch (DbUpdateException ex) when (ex.InnerException is PostgresException { SqlState: "23505" })
        {
            return null;
        }
        return user;
    }
    
    public async Task<AppUser?> ValidateCredentials(LoginRequest request)
    {
        var user = await _db.AppUsers.FirstOrDefaultAsync(u => u.Username == request.Username);
        if (user is null) return null;
        if (!user.IsActive) return null;  
        if (!_passwordService.Verify(user, request.Password)) return null;
        return user;
    }
}