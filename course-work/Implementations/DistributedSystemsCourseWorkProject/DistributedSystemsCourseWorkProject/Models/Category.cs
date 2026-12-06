using System.ComponentModel.DataAnnotations;

namespace DistributedSystemsCourseWorkProject.Models;

public class Category
{
    public long Id { get; set; }
    [Required] [MaxLength(32)] public required string Name { get; set; }
    public ICollection<Product> Products { get; set; } = new List<Product>();
}