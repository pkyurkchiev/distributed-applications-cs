using System;
using System.Collections.Generic;

namespace BackendTest.Models;

public partial class AppUser
{
    public long Id { get; set; }

    public string Email { get; set; } = null!;

    public string FullName { get; set; } = null!;

    public string Role { get; set; } = null!;

    public DateTime CreatedAt { get; set; }

    public string Username { get; set; } = null!;

    public string PasswordHash { get; set; } = null!;

    public bool IsActive { get; set; }

    public virtual ICollection<BookingSeries> BookingSeries { get; set; } = new List<BookingSeries>();

    public virtual ICollection<Booking> Bookings { get; set; } = new List<Booking>();
}
