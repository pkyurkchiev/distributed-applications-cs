namespace BackendTest.Models.Requests;

public class GetBookingRequest
{
    public string? roomName { get; set; }
    public BookingStatus? status { get; set; }
    public DateTimeOffset? date { get; set; }
    public DateTimeOffset? startTime { get; set; }
    public DateTimeOffset? endTime { get; set; }
}