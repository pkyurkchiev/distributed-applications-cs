namespace DistributedSystemsCourseWorkProject.Dtos;

public record AddCartItemDto(long ProductId, int Quantity);
public record UpdateCartItemDto(int Quantity);

public record CartLineDto(
    long Id,
    long ProductId,
    string Name,
    string Category,
    decimal UnitPrice,
    decimal CurrentPrice,
    int Quantity,
    bool IsAvailable
);