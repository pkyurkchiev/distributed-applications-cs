using System.ComponentModel.DataAnnotations;

namespace DistributedSystemsCourseWorkProject.Models;

public class User
{
    public long Id { get; set; }
    [Required] [MaxLength(32)] public required string Username { get; set; }
    [Required] [MaxLength(256)] public required string Email { get; set; }
    [Required] public required string PasswordHash { get; set; }
    public UserRole Role { get; set; } = UserRole.User;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}