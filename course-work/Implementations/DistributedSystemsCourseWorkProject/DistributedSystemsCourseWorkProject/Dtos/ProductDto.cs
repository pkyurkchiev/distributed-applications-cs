namespace DistributedSystemsCourseWorkProject.Dtos;

public record ProductDto(
    long Id,
    string Name,
    string Brand,
    string Category,
    string Description,
    decimal Price,
    // Дали продуктът е видим и продаваем в момента
    bool IsActive,
    // Дали продуктът е премахнат от системата (soft delete)
    bool IsDeleted,
    Dictionary<string, string> Specifications
);