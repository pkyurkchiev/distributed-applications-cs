namespace BackendTest.Models.Return_Objects;

public class BookingReturn
{
    public DateTimeOffset StartsAt { get; set; }
    public DateTimeOffset EndsAt { get; set; }
    public BookingStatus Status { get; set; }
    public string? Purpose { get; set; }
    public DateTimeOffset CreatedAt { get; set; }

    public Room Room { get; set; } = null!;
    public AppUser User { get; set; } = null!;
    public BookingSeries? Series { get; set; }
}