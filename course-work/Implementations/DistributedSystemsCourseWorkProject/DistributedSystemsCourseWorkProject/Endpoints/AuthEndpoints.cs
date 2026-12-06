using System.Security.Claims;
using DistributedSystemsCourseWorkProject.Data;
using DistributedSystemsCourseWorkProject.Dtos;
using DistributedSystemsCourseWorkProject.Models;
using DistributedSystemsCourseWorkProject.Services;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace DistributedSystemsCourseWorkProject.Endpoints;

public static class AuthEndpoints
{
    private const string CookieName = "access_token";

    private static CookieOptions BuildCookieOptions(HttpContext ctx, DateTime? expires = null) => new()
    {
        HttpOnly = true,
        Secure = ctx.Request.IsHttps,
        SameSite = SameSiteMode.Lax,
        Path = "/",
        Expires = expires
    };

    public static void MapAuthEndpoints(this RouteGroupBuilder app)
    {
        var group = app.MapGroup("/auth");

        group.MapPost("/register", async (RegisterDto dto, HttpContext ctx, DatabaseContext db, IPasswordHasher<User> hasher, TokenService tokens) =>
        {
            var username = dto.Username.Trim();
            var email = dto.Email.Trim().ToLowerInvariant();

            if (await db.Users.AnyAsync(u => u.Username.ToLower() == username.ToLower()))
                return Results.Conflict("Потребителското име е заето.");
            if (await db.Users.AnyAsync(u => u.Email == email))
                return Results.Conflict("Този имейл вече е регистриран.");

            var user = new User { Username = username, Email = email, PasswordHash = "" };
            user.PasswordHash = hasher.HashPassword(user, dto.Password);

            db.Users.Add(user);
            await db.SaveChangesAsync();

            var (token, expires) = tokens.Create(user);
            ctx.Response.Cookies.Append(CookieName, token, BuildCookieOptions(ctx, expires));
            return Results.Ok(new UserDto(user.Username, user.Role.ToString()));
        });
        
        group.MapPost("/login", async (LoginDto dto, HttpContext ctx, DatabaseContext db, IPasswordHasher<User> hasher, TokenService tokens) =>
        {
            var login = dto.Login.Trim();
            var user = await db.Users.FirstOrDefaultAsync(u =>
                u.Username.ToLower() == login.ToLower() || u.Email == login.ToLowerInvariant());

            if (user is null ||
                hasher.VerifyHashedPassword(user, user.PasswordHash, dto.Password) == PasswordVerificationResult.Failed)
                return Results.Unauthorized();

            var (token, expires) = tokens.Create(user);
            ctx.Response.Cookies.Append(CookieName, token, BuildCookieOptions(ctx, expires));
            return Results.Ok(new UserDto(user.Username, user.Role.ToString()));
        });

        group.MapPost("/logout", (HttpContext ctx) =>
        {
            ctx.Response.Cookies.Delete(CookieName, BuildCookieOptions(ctx));
            return Results.NoContent();
        });
        
        group.MapGet("/me", async (ClaimsPrincipal principal, DatabaseContext db) =>
        {
            var sub = principal.FindFirstValue("sub");
            if (sub is null) return Results.NoContent();

            var user = await db.Users.FindAsync(long.Parse(sub));
            return user is null
                ? Results.NoContent()
                : Results.Ok(new { user.Username, user.Email, Role = user.Role.ToString() });
        });
    }
}