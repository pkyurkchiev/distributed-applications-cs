namespace BackendTest.Models.Requests;

public class GetRoomRequest
{
    //? is there because otherwise the fields will never be null and the queries will not work
    public string? Name { get; set; }
    public RoomType? RoomType { get; set; }
    public int? MinCapacity { get; set; }
    public int? MaxCapacity { get; set; }
    public bool? RequiresApproval { get; set; }
    public bool? IsActive { get; set; }
}