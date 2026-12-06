using System.ComponentModel.DataAnnotations;

namespace DistributedSystemsCourseWorkProject.Models;

public class Order
{
    public long Id { get; set; }
    public long UserId { get; set; }
    public User User { get; set; } = null!;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    [Required] [MaxLength(300)] public required string Address { get; set; }
    [Required] [MaxLength(32)] public required string Phone { get; set; }
    public OrderStatus Status { get; set; } = OrderStatus.Pending;
    public ICollection<OrderItem> Items { get; set; } = new List<OrderItem>();
}