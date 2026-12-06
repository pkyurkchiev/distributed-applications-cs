using System.ComponentModel.DataAnnotations;

namespace DistributedSystemsCourseWorkProject.Dtos;

public record CreateProductDto(
    [Required] [StringLength(64)] string Name,
    [Required] [StringLength(64)] string Brand,
    [Required] long CategoryId,
    [StringLength(2048)] string Description,
    [Range(typeof(decimal), "0.01", "25000")] decimal Price,
    Dictionary<string, string>? Specifications
);