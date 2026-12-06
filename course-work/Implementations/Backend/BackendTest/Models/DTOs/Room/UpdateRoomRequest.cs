namespace BackendTest.Models.Requests;

public class UpdateRoomRequest
{
    public string Name { get; set; } = null!;
    public RoomType RoomType { get; set; }
    public int Capacity { get; set; }
    public bool RequiresApproval { get; set; }
    public bool IsActive { get; set; }
    public string? Notes { get; set; }
    public decimal? AreaSqm { get; set; }
}