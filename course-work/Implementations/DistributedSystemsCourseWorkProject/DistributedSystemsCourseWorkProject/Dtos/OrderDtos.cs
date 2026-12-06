using System.ComponentModel.DataAnnotations;

namespace DistributedSystemsCourseWorkProject.Dtos;

public record CreateOrderDto(
    [Required] [StringLength(300, MinimumLength = 5)] string Address,
    [Required] [StringLength(32)] string Phone
);

public record UpdateOrderStatusDto([Required] string Status);

public record OrderItemDto(long Id, long ProductId, string ProductName, string Category, int Quantity, decimal UnitPrice);

public record OrderDto(
    long Id,
    string Username,
    string Email,
    string Phone,
    string Address,
    DateTime CreatedAt,
    string Status,
    decimal Total,
    List<OrderItemDto> Items
);