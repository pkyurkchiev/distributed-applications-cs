using System.ComponentModel.DataAnnotations;

namespace HotelProject.Models
{
    public class Room
    {
        public int Id { get; set; }
        [Required, StringLength(10)] public string Number { get; set; } = "";
        [Required, StringLength(50)] public string Type { get; set; } = "";
        [Range(1,10)] public int Capacity { get; set; }
        [Range(0.01, 10000)] public decimal PricePerNight { get; set; }
        public bool HasBalcony { get; set; }
        public DateTime? LastRenovated { get; set; }
        public List<Reservation> Reservations { get; set; } = new();
    }
}
