using BackendTest.Models;
using BackendTest.Models.Requests;
using BackendTest.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace BackendTest.Controllers;

[ApiController]
[Route("Rooms")]
[Authorize]
public class RoomsController : ControllerBase
{
    private readonly RoomsService _roomsService;

    public RoomsController(RoomsService roomsService)
    {
        _roomsService = roomsService;
    }

    [HttpGet]
    [AllowAnonymous]
    public async Task<IActionResult> GetRooms([FromQuery] GetRoomRequest request)
    {
        if (User.Identity?.IsAuthenticated != true)
            request = new GetRoomRequest(); // guests get the plain list

        return Ok(await _roomsService.GetRooms(request));
    }

    [HttpGet("{id:long}")]
    public async Task<IActionResult> GetRoomById(long id)
    {
        Room? room = await _roomsService.GetRoomById(id);
        return room is null ? NotFound() : Ok(room);
    }

    [HttpPost]
    public async Task<IActionResult> AddRoom([FromBody] CreateRoomRequest request)
    {
        Room room = await _roomsService.AddRoom(request);
        return CreatedAtAction(nameof(GetRoomById), new { id = room.Id }, room);
    }

    [HttpPut("{id:long}")]
    public async Task<IActionResult> UpdateRoom(long id, [FromBody] UpdateRoomRequest request)
    {
        Room? room = await _roomsService.UpdateRoom(id, request);
        return room is null ? NotFound() : NoContent();
    }

    [HttpDelete("{id:long}")]
    public async Task<IActionResult> DeleteRoom(long id)
    {
        bool deleted = await _roomsService.DeleteRoom(id);
        return deleted ? NoContent() : NotFound();
    }
}