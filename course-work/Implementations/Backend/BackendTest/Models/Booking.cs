using System;
using System.Collections.Generic;
using NpgsqlTypes;

namespace BackendTest.Models;

public partial class Booking
{
    public long Id { get; set; }

    public long RoomId { get; set; }

    public long UserId { get; set; }

    public DateTime StartsAt { get; set; }

    public DateTime EndsAt { get; set; }

    public NpgsqlRange<DateTime>? During { get; set; }

    public string Status { get; set; } = null!;

    public string? Purpose { get; set; }

    public DateTime CreatedAt { get; set; }

    public virtual Room Room { get; set; } = null!;

    public virtual AppUser User { get; set; } = null!;
    
    public long SeriesId { get; set; }
    
    public virtual BookingSeries Series { get; set; } = null!;
}
