using System.Security.Claims;
using BackendTest.Models.Requests;
using BackendTest.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Npgsql;

namespace BackendTest.Controllers;

[ApiController]
[Route("Users")]
[Authorize(Roles = "Admin")]   // every endpoint here is admin only
public class UsersController : ControllerBase
{
    private readonly UsersService usersService;

    public UsersController(UsersService usersService)
    {
        this.usersService = usersService;
    }

    [HttpGet]
    public async Task<IActionResult> GetUsers([FromQuery] GetUsersRequest request) =>
        Ok(await usersService.GetUsers(request));

    [HttpPost]
    public Task<IActionResult> CreateUser([FromBody] CreateUserRequest request) => Guard(async () =>
        Created("/Users", await usersService.CreateUser(request)));

    [HttpPut("{id:long}")]
    public Task<IActionResult> UpdateUser(long id, [FromBody] UpdateUserRequest request) => Guard(async () =>
    {
        var updated = await usersService.UpdateUser(id, request, CurrentUserId());
        return updated is null ? NotFound() : Ok(updated);
    });

    [HttpPut("{id:long}/password")]
    public Task<IActionResult> ResetPassword(long id, [FromBody] ResetPasswordRequest request) => Guard(async () =>
        await usersService.ResetPassword(id, request) ? NoContent() : NotFound());

    [HttpDelete("{id:long}")]
    public Task<IActionResult> DeleteUser(long id) => Guard(async () =>
        await usersService.DeleteUser(id, CurrentUserId()) ? NoContent() : NotFound());

    // ---------- helpers ----------

    private long CurrentUserId()
    {
        string? value = User.FindFirstValue(ClaimTypes.NameIdentifier) ?? User.FindFirstValue("sub");
        return long.TryParse(value, out long id) ? id : -1;
    }

    private async Task<IActionResult> Guard(Func<Task<IActionResult>> action)
    {
        try { return await action(); }
        catch (UserRuleException ex)
        {
            return StatusCode(ex.StatusCode, new { message = ex.Message });
        }
        catch (DbUpdateException ex) when (ex.InnerException is PostgresException { SqlState: PostgresErrorCodes.ForeignKeyViolation })
        {
            return Conflict(new { message = "This user has bookings and can't be deleted. Deactivate the account instead." });
        }
        catch (DbUpdateException ex) when (ex.InnerException is PostgresException { SqlState: PostgresErrorCodes.UniqueViolation })
        {
            return Conflict(new { message = "Username or email is already in use." });
        }
    }
}