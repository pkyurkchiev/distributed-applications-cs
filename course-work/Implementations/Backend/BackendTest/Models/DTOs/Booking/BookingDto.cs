namespace BackendTest.Models.Requests;

public class BookingDto
{
    public long Id { get; set; }
    public string RoomNumber { get; set; } = null!;
    public DateTime StartsAt { get; set; }
    public DateTime EndsAt { get; set; }
    public DateTime CreatedAt { get; set; }
    public string Status { get; set; } = null!;
    public string? Purpose { get; set; }
    public long SeriesId { get; set; } 
}