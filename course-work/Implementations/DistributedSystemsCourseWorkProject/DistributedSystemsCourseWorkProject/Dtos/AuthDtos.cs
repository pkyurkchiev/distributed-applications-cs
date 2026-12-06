using System.ComponentModel.DataAnnotations;

namespace DistributedSystemsCourseWorkProject.Dtos;

public record RegisterDto(
    [Required] [StringLength(32, MinimumLength = 3)] string Username,
    [Required] [EmailAddress] [StringLength(256)] string Email,
    [Required] [StringLength(100, MinimumLength = 8)] string Password
);

public record LoginDto([Required] string Login, [Required] string Password);

public record UserDto(string Username, string Role);