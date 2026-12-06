using System.ComponentModel.DataAnnotations;

namespace DistributedSystemsCourseWorkProject.Dtos;

public record ImageUploadDto
{
    [Required] [StringLength(3_000_000)] string ImageBase64;
}