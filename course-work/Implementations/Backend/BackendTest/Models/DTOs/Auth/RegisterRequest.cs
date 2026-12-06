using System.ComponentModel.DataAnnotations;

namespace BackendTest.Models.DTOs.User;

public class RegisterRequest
{
    [Required, StringLength(50, MinimumLength = 3)]
    public string Username { get; set; } = null!;
    [Required, StringLength(100, MinimumLength = 6)]
    public string Password { get; set; } = null!;
    [Required, StringLength(150), EmailAddress]
    public string Email { get; set; } = null!;
    [StringLength(100)]
    public string? FullName { get; set; }   // optional; defaults to Username if null
}