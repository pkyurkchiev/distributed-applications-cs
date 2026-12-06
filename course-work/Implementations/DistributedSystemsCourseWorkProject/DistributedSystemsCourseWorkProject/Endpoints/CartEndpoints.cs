using System.Security.Claims;
using DistributedSystemsCourseWorkProject.Data;
using DistributedSystemsCourseWorkProject.Dtos;
using DistributedSystemsCourseWorkProject.Models;
using Microsoft.EntityFrameworkCore;

namespace DistributedSystemsCourseWorkProject.Endpoints;

public static class CartEndpoints
{
    private static long GetUserId(ClaimsPrincipal principal) => long.Parse(principal.FindFirstValue("sub")!);

    private static Task<List<CartLineDto>> LoadCart(DatabaseContext db, long userId) =>
        db.CartItems
            .AsNoTracking()
            .Where(c => c.UserId == userId)
            .OrderBy(c => c.Id)
            .Select(c => new CartLineDto(
                c.Id,
                c.ProductId,
                c.Product.Name,
                c.Product.Category.Name,
                c.UnitPrice,
                c.Product.Price,
                c.Quantity,
                !c.Product.IsDeleted && c.Product.IsActive))
            .ToListAsync();

    public static void MapCartEndpoints(this RouteGroupBuilder app)
    {
        var group = app.MapGroup("/cart").RequireAuthorization();

        group.MapGet("/", async (ClaimsPrincipal principal, DatabaseContext db) =>
            Results.Ok(await LoadCart(db, GetUserId(principal))));

        // добавяне цената се взема от базата в този момент
        group.MapPost("/items", async (AddCartItemDto dto, ClaimsPrincipal principal, DatabaseContext db) =>
        {
            if (dto.Quantity < 1) return Results.BadRequest("Quantity must be at least 1.");

            var userId = GetUserId(principal);
            var product = await db.Products
                .AsNoTracking()
                .FirstOrDefaultAsync(p => p.Id == dto.ProductId && !p.IsDeleted && p.IsActive);
            if (product is null) return Results.NotFound("This product is not available.");

            // ред = продукт + цена, друга цена означава нов ред
            for (var attempt = 0; attempt < 2; attempt++)
            {
                var line = await db.CartItems.FirstOrDefaultAsync(c =>
                    c.UserId == userId && c.ProductId == product.Id && c.UnitPrice == product.Price);

                if (line is null)
                    db.CartItems.Add(new CartItem
                    {
                        UserId = userId,
                        ProductId = product.Id,
                        UnitPrice = product.Price,
                        Quantity = dto.Quantity
                    });
                else
                    line.Quantity += dto.Quantity;

                try
                {
                    await db.SaveChangesAsync();
                    break;
                }
                catch (DbUpdateException) when (attempt == 0)
                {
                    db.ChangeTracker.Clear();
                }
            }

            return Results.Ok(await LoadCart(db, userId));
        });
        
        group.MapPut("/items/{id:long}", async (long id, UpdateCartItemDto dto, ClaimsPrincipal principal, DatabaseContext db) =>
        {
            if (dto.Quantity < 1) return Results.BadRequest("Quantity must be at least 1. Remove the product instead.");

            var userId = GetUserId(principal);
            var line = await db.CartItems.FirstOrDefaultAsync(c => c.Id == id && c.UserId == userId);
            if (line is null) return Results.NotFound();

            line.Quantity = dto.Quantity;
            await db.SaveChangesAsync();
            return Results.Ok(await LoadCart(db, userId));
        });

        group.MapDelete("/items/{id:long}", async (long id, ClaimsPrincipal principal, DatabaseContext db) =>
        {
            var userId = GetUserId(principal);
            var line = await db.CartItems.FirstOrDefaultAsync(c => c.Id == id && c.UserId == userId);
            if (line is null) return Results.NotFound();

            db.CartItems.Remove(line);
            await db.SaveChangesAsync();
            return Results.Ok(await LoadCart(db, userId));
        });

        group.MapDelete("/", async (ClaimsPrincipal principal, DatabaseContext db) =>
        {
            var userId = GetUserId(principal);
            await db.CartItems.Where(c => c.UserId == userId).ExecuteDeleteAsync();
            return Results.Ok(new List<CartLineDto>());
        });
    }
}