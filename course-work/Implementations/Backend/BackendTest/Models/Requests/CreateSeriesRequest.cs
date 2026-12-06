using System.ComponentModel.DataAnnotations;

namespace BackendTest.Models.Requests;

public enum Recurrence { Once, Daily, Weekly, Biweekly }

public class CreateSeriesRequest : IValidatableObject
{
    [Range(1, long.MaxValue)]
    public long RoomId { get; set; }

    [Required, StringLength(200)]
    public string Purpose { get; set; } = null!;

    public Recurrence Recurrence { get; set; } = Recurrence.Once;

    public DateOnly StartsOn { get; set; }
    public TimeOnly StartTime { get; set; }
    public TimeOnly EndTime { get; set; }

    [Range(1, 52)]
    public int Occurrences { get; set; } = 1;

    public IEnumerable<ValidationResult> Validate(ValidationContext context)
    {
        if (EndTime <= StartTime)
            yield return new ValidationResult("End time must be after start time.", new[] { nameof(EndTime) });
    }
}

public class SetStatusRequest
{
    [Required, RegularExpression("^(pending|confirmed|cancelled)$")]
    public string Status { get; set; } = null!;
}

public class SeriesDto
{
    public long Id { get; set; }
    public long RoomId { get; set; }
    public string RoomNumber { get; set; } = null!;
    public string CreatedBy { get; set; } = null!;
    public string Purpose { get; set; } = null!;
    public string RecurPattern { get; set; } = null!;
    public DateOnly StartsOn { get; set; }
    public TimeOnly StartTime { get; set; }
    public TimeOnly EndTime { get; set; }
    public int Occurrences { get; set; }
}