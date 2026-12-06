using System.Security.Claims;
using BackendTest.Models.Requests;
using BackendTest.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Npgsql;

namespace BackendTest.Controllers;

[ApiController]
[Route("Bookings")]
public class BookingsController : ControllerBase
{
    private readonly BookingsService bookingsService;

    public BookingsController(BookingsService bookingsService)
    {
        this.bookingsService = bookingsService;
    }

    [HttpGet]
    [AllowAnonymous]
    public async Task<IActionResult> GetBookings([FromQuery] GetBookingRequest request)
    {
        if (User.Identity?.IsAuthenticated != true)
            request = new GetBookingRequest(); // guests get the plain list

        return Ok(await bookingsService.GetBookings(request));
    }

    [HttpGet("series")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> GetSeries() => Ok(await bookingsService.GetSeriesList());

    [HttpPost("series")]
    [Authorize(Roles = "Staff,Admin")]
    public Task<IActionResult> CreateSeries([FromBody] CreateSeriesRequest request) => Guard(async () =>
    {
        if (!TryGetUserId(out long userId)) return Unauthorized();
        long id = await bookingsService.CreateSeries(request, userId, User.IsInRole("Admin"));
        return Created($"/Bookings/series/{id}", new { id });
    });

    [HttpPut("series/{id:long}")]
    [Authorize(Roles = "Admin")]
    public Task<IActionResult> UpdateSeries(long id, [FromBody] CreateSeriesRequest request) => Guard(async () =>
    {
        await bookingsService.UpdateSeries(id, request);
        return NoContent();
    });

    [HttpDelete("series/{id:long}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> DeleteSeries(long id) =>
        await bookingsService.DeleteSeries(id) ? NoContent() : NotFound();

    [HttpDelete("{id:long}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> DeleteBooking(long id) =>
        await bookingsService.DeleteBooking(id) ? NoContent() : NotFound();

    [HttpPatch("series/{id:long}/status")]
    [Authorize(Roles = "Admin")]
    public Task<IActionResult> SetSeriesStatus(long id, [FromBody] SetStatusRequest request) => Guard(async () =>
        await bookingsService.SetSeriesStatus(id, request.Status) ? NoContent() : NotFound());

    [HttpPatch("{id:long}/status")]
    [Authorize(Roles = "Admin")]
    public Task<IActionResult> SetBookingStatus(long id, [FromBody] SetStatusRequest request) => Guard(async () =>
        await bookingsService.SetBookingStatus(id, request.Status) ? NoContent() : NotFound());

    private bool TryGetUserId(out long userId)
    {
        string? value = User.FindFirstValue(ClaimTypes.NameIdentifier) ?? User.FindFirstValue("sub");
        return long.TryParse(value, out userId);
    }

    private async Task<IActionResult> Guard(Func<Task<IActionResult>> action)
    {
        try { return await action(); }
        catch (BookingRuleException ex) { return StatusCode(ex.StatusCode, new { message = ex.Message }); }
        catch (Exception ex) when (IsExclusionViolation(ex))
        {
            return Conflict(new { message = "That time overlaps an existing booking for this room." });
        }
    }

    private static bool IsExclusionViolation(Exception ex) =>
        ex is PostgresException { SqlState: PostgresErrorCodes.ExclusionViolation } ||
        ex.InnerException is PostgresException { SqlState: PostgresErrorCodes.ExclusionViolation };
}