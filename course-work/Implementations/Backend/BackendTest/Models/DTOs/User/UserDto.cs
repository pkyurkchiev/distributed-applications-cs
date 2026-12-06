using System.ComponentModel.DataAnnotations;

namespace BackendTest.Models.Requests;

public class UserDto
{
    public long Id { get; set; }
    public string Username { get; set; } = null!;
    public string Email { get; set; } = null!;
    public string FullName { get; set; } = null!;
    public string Role { get; set; } = null!;
    public bool IsActive { get; set; }
    public DateTime CreatedAt { get; set; }
}

public class GetUsersRequest
{
    public string? Username { get; set; }
    public string? Email { get; set; }
    public string? Role { get; set; }
    public bool? IsActive { get; set; }
}

public class CreateUserRequest
{
    [Required, StringLength(50, MinimumLength = 3)]
    public string Username { get; set; } = null!;

    [Required, StringLength(150), EmailAddress]
    public string Email { get; set; } = null!;

    [Required, StringLength(100)]
    public string FullName { get; set; } = null!;

    [Required, StringLength(100, MinimumLength = 6)]
    public string Password { get; set; } = null!;

    [Required, RegularExpression("^(Student|Staff|Admin)$")]
    public string Role { get; set; } = "Student";

    public bool IsActive { get; set; } = true;
}

public class UpdateUserRequest
{
    [Required, StringLength(50, MinimumLength = 3)]
    public string Username { get; set; } = null!;

    [Required, StringLength(150), EmailAddress]
    public string Email { get; set; } = null!;

    [Required, StringLength(100)]
    public string FullName { get; set; } = null!;

    [Required, RegularExpression("^(Student|Staff|Admin)$")]
    public string Role { get; set; } = null!;

    public bool IsActive { get; set; }
}

public class ResetPasswordRequest
{
    [Required, StringLength(100, MinimumLength = 6)]
    public string Password { get; set; } = null!;
}