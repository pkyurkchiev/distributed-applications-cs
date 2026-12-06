using System;
using System.Collections.Generic;

namespace BackendTest.Models;

public partial class Room
{
    public long Id { get; set; }

    public string Name { get; set; } = null!;

    public string RoomType { get; set; } = null!;

    public int Capacity { get; set; }

    public bool RequiresApproval { get; set; }

    public bool IsActive { get; set; }

    public string? Notes { get; set; }

    public decimal? AreaSqm { get; set; }

    public virtual ICollection<BookingSeries> BookingSeries { get; set; } = new List<BookingSeries>();

    public virtual ICollection<Booking> Bookings { get; set; } = new List<Booking>();
}
