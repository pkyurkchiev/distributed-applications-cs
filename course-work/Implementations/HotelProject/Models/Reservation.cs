using System.ComponentModel.DataAnnotations;

namespace HotelProject.Models
{
    public class Reservation : IValidatableObject
    {
        public int Id { get; set; }
        public int RoomId { get; set; }
        public Room? Room { get; set; }
        public int GuestId { get; set; }
        public Guest? Guest { get; set; }
        [Required] public DateTime CheckIn { get; set; }
        [Required] public DateTime CheckOut { get; set; }
        public decimal TotalPrice { get; set; }
        public bool isPaid { get; set; }
        [StringLength(500)] public string? Notes { get; set; }

        public IEnumerable<ValidationResult> Validate(ValidationContext ctx)
        {
            if(CheckOut <= CheckIn)
            {
                yield return new ValidationResult("Check-out must be after Check-in", new[] { nameof(CheckOut) });
            }
        }
    }
}
