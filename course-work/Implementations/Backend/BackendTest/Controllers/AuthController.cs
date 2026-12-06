using BackendTest.Models.DTOs.User;
using BackendTest.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace BackendTest.Controllers;

[ApiController]
[Route("Auth")]
public class AuthController : ControllerBase
{
    private readonly AuthService _authService;
    private readonly TokenService _tokenService;

    public AuthController(AuthService authService, TokenService tokenService)
    {
        _authService = authService;
        _tokenService = tokenService;
    }

    [HttpPost("Register")]
    [AllowAnonymous]
    public async Task<IActionResult> Register([FromBody] RegisterRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.Username)
            || string.IsNullOrWhiteSpace(request.Password)
            || string.IsNullOrWhiteSpace(request.Email))
        {
            return BadRequest(new { error = "username, password, and email are required." });
        }

        var user = await _authService.Register(request);
        if (user is null)
            return Conflict(new { error = "Username is already taken." });

        return CreatedAtAction(
            nameof(Register),   // no dedicated GET-user endpoint yet; harmless placeholder
            new { id = user.Id },
            new RegisterResponse { Id = user.Id, Username = user.Username });
    }
    
    [HttpPost("Login")]
    public async Task<IActionResult> Login([FromBody] LoginRequest request)
    {
        var user = await _authService.ValidateCredentials(request);
        if (user is null)
            return Unauthorized(new { message = "Invalid username or password" });

        var token = _tokenService.CreateAccessToken(user);

        return Ok(new
        {
            accessToken = token,
            tokenType = "Bearer",
            expiresIn = 3600,
            user = new
            {
                id = user.Id,
                username = user.Username,
                email = user.Email,
                fullName = user.FullName,
                role = user.Role.ToString()
            }
        });
    }
}