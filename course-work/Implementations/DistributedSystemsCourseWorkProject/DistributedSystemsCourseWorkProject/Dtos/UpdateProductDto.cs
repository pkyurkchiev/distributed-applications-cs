using System.ComponentModel.DataAnnotations;

namespace DistributedSystemsCourseWorkProject.Dtos;

public record UpdateProductDto(
    [Required] [StringLength(64)] string Name,
    [Required] [StringLength(64)] string Brand,
    [Required] long CategoryId,
    [Required] [StringLength(2048)] string Description,
    [Range(typeof(decimal), "0.01", "25000")] decimal Price,
    bool? IsActive,
    bool? IsDeleted,
    Dictionary<string, string>? Specifications
);