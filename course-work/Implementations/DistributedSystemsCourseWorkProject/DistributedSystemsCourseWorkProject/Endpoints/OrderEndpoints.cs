using System.Security.Claims;
using System.Text.RegularExpressions;
using DistributedSystemsCourseWorkProject.Data;
using DistributedSystemsCourseWorkProject.Dtos;
using DistributedSystemsCourseWorkProject.Models;
using Microsoft.EntityFrameworkCore;

namespace DistributedSystemsCourseWorkProject.Endpoints;

public static class OrdersEndpoints
{
    private static bool IsValidPhone(string phone) =>
        Regex.IsMatch(phone, @"^\+?[0-9 ()\-]{6,20}$") && phone.Count(char.IsDigit) >= 6;

    public static void MapOrdersEndpoints(this RouteGroupBuilder app)
    {
        var group = app.MapGroup("/orders");
        
        group.MapPost("/", async (CreateOrderDto dto, ClaimsPrincipal principal, DatabaseContext db) =>
        {
            var address = dto.Address.Trim();
            var phone = dto.Phone.Trim();

            if (address.Length < 5) return Results.BadRequest("Please enter a valid delivery address.");
            if (!IsValidPhone(phone)) return Results.BadRequest("Please enter a valid phone number.");

            var userId = long.Parse(principal.FindFirstValue("sub")!);

            var cart = await db.CartItems
                .Include(c => c.Product)
                .Where(c => c.UserId == userId)
                .OrderBy(c => c.Id)
                .ToListAsync();

            if (cart.Count == 0) return Results.BadRequest("The cart is empty.");

            var unavailable = cart
                .Where(c => c.Product.IsDeleted || !c.Product.IsActive)
                .Select(c => $"\"{c.Product.Name}\"")
                .Distinct()
                .ToList();

            if (unavailable.Count > 0)
                return Results.Conflict($"No longer available: {string.Join(", ", unavailable)}. Remove them from the cart and try again.");

            var order = new Order
            {
                UserId = userId,
                Address = address,
                Phone = phone,
                Items = cart.Select(c => new OrderItem
                {
                    ProductId = c.ProductId,
                    Quantity = c.Quantity,
                    UnitPrice = c.UnitPrice
                }).ToList()
            };

            db.Orders.Add(order);
            db.CartItems.RemoveRange(cart);

            try
            {
                await db.SaveChangesAsync();
            }
            catch (DbUpdateConcurrencyException)
            {
                return Results.Conflict("Your cart has changed. Please check it and try again.");
            }

            return Results.Ok(new { orderId = order.Id });
        }).RequireAuthorization();

        // GET: all orders for the admin (newest first)
        group.MapGet("/", async (DatabaseContext db) =>
        {
            var orders = await db.Orders
                .AsNoTracking()
                .AsSplitQuery()
                .Include(o => o.User)
                .Include(o => o.Items).ThenInclude(i => i.Product).ThenInclude(p => p.Category)
                .OrderByDescending(o => o.CreatedAt)
                .Take(500)
                .ToListAsync();

            var result = orders.Select(o => new OrderDto(
                o.Id,
                o.User.Username,
                o.User.Email,
                o.Phone,
                o.Address,
                o.CreatedAt,
                o.Status.ToString(),
                o.Items.Sum(i => i.UnitPrice * i.Quantity),
                o.Items.Select(i => new OrderItemDto(
                    i.Id, i.ProductId, i.Product.Name, i.Product.Category.Name, i.Quantity, i.UnitPrice)).ToList()
            )).ToList();

            return Results.Ok(result);
        }).RequireAuthorization("AdminOnly");

        // PUT: approve / decline (or put back to pending)
        group.MapPut("/{id:long}/status", async (long id, UpdateOrderStatusDto dto, DatabaseContext db) =>
        {
            if (!Enum.TryParse<OrderStatus>(dto.Status, ignoreCase: true, out var status) || !Enum.IsDefined(status))
                return Results.BadRequest("Status must be Pending, Approved or Declined.");

            var order = await db.Orders.FindAsync(id);
            if (order is null) return Results.NotFound();

            order.Status = status;
            await db.SaveChangesAsync();
            return Results.NoContent();
        }).RequireAuthorization("AdminOnly");

        // DELETE: removes the order together with its items
        group.MapDelete("/{id:long}", async (long id, DatabaseContext db) =>
        {
            var order = await db.Orders.FindAsync(id);
            if (order is null) return Results.NotFound();

            db.Orders.Remove(order);
            await db.SaveChangesAsync();
            return Results.NoContent();
        }).RequireAuthorization("AdminOnly");
    }
}