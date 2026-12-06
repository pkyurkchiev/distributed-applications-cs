using System;
using System.Collections.Generic;

namespace BackendTest.Models;

public partial class BookingSeries
{
    public long Id { get; set; }

    public long CreatedBy { get; set; }

    public long RoomId { get; set; }

    public string Purpose { get; set; } = null!;

    public string RecurPattern { get; set; } = null!;

    public DateOnly StartsOn { get; set; }

    public int Occurrences { get; set; }

    public DateTime CreatedAt { get; set; }

    public TimeOnly StartTime { get; set; }

    public TimeOnly EndTime { get; set; }

    public virtual ICollection<Booking> Bookings { get; set; } = new List<Booking>();

    public virtual AppUser CreatedByNavigation { get; set; } = null!;

    public virtual Room Room { get; set; } = null!;
}
