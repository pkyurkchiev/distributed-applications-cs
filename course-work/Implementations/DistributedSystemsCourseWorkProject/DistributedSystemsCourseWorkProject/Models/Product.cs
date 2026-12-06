using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace DistributedSystemsCourseWorkProject.Models;

public class Product
{
    public long Id { get; set; }
    [Required] [MaxLength(64)] public required string Name { get; set; }
    [Required] [MaxLength(64)] public required string Brand { get; set; }
    public long CategoryId { get; set; }
    public Category Category { get; set; } = null!;
    [Required] [MaxLength(2048)] public required string Description { get; set; }
    [Range(typeof(decimal), "0.01", "25000")] public decimal Price { get; set; }
    public bool IsActive { get; set; } = true;
    public bool IsDeleted { get; set; } = false;
    public ProductImage? Image { get; set; }
    public Dictionary<string, string>? Specifications { get; set; }
}