using Microsoft.AspNetCore.Antiforgery;
using System.ComponentModel.DataAnnotations;

namespace HotelProject.Models
{
    public class Guest
    {
        public int Id { get; set; }
        [Required, StringLength(50)] public string FirstName { get; set; } = "";
        [Required, StringLength(50)] public string LastName { get; set; } = "";
        [Required, EmailAddress, StringLength(100)] public string Email { get; set; } = "";
        [StringLength(20)] public string? Phone { get; set; }
        [Required]
        [DataType(DataType.Date)]
        public DateTime BirthDate { get; set; }
        [Required]
        [Range(0, 1000000, ErrorMessage = "Loyal Points must be between 0 and 1000000.")]
        public int LoyalPoints { get; set; } = 0;
        public List<Reservation> Reservations { get; set; } = new();
        public bool IsVip { get; set; }

    }
}
