using System.ComponentModel.DataAnnotations;

namespace BackendTest.Models.Requests;

public class CreateRoomRequest
{
    [Required, StringLength(50)]
    public string Name { get; set; } = null!;

    [Required]
    public RoomType RoomType { get; set; }

    [Range(1, int.MaxValue)]
    public int Capacity { get; set; }

    public bool RequiresApproval { get; set; }
    public bool IsActive { get; set; }

    [StringLength(500)]
    public string? Notes { get; set; }

    [Range(0, 9999.99)]
    public decimal? AreaSqm { get; set; }
}