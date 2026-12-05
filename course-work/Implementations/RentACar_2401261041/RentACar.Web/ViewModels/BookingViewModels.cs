using System.ComponentModel.DataAnnotations;

namespace RentACar.Web.ViewModels;

/// <summary>Данните, които клиентът попълва сам за себе си преди първата резервация.</summary>
public class BookingProfileViewModel
{
    [Required(ErrorMessage = "Името е задължително.")]
    [StringLength(50, ErrorMessage = "Името може да е най-много {1} символа.")]
    [Display(Name = "Име")]
    public string FirstName { get; set; } = string.Empty;

    [Required(ErrorMessage = "Фамилията е задължителна.")]
    [StringLength(50, ErrorMessage = "Фамилията може да е най-много {1} символа.")]
    [Display(Name = "Фамилия")]
    public string LastName { get; set; } = string.Empty;

    [Required(ErrorMessage = "Телефонът е задължителен.")]
    [StringLength(20, ErrorMessage = "Телефонът може да е най-много {1} символа.")]
    [Phone(ErrorMessage = "Невалиден телефон.")]
    [Display(Name = "Телефон")]
    public string? Phone { get; set; }

    [DataType(DataType.Date)]
    [Display(Name = "Дата на раждане")]
    public DateTime BirthDate { get; set; } = new DateTime(2000, 1, 1);

    [Range(0, 70, ErrorMessage = "Стажът трябва да е между {1} и {2} години.")]
    [Display(Name = "Шофьорски стаж (г.)")]
    public int DrivingExperienceYears { get; set; }
}

/// <summary>Формата „Резервирай“ за клиента.</summary>
public class BookingCreateViewModel
{
    public int CarId { get; set; }

    [Required(ErrorMessage = "Началната дата е задължителна.")]
    [DataType(DataType.Date)]
    [Display(Name = "От дата")]
    public DateTime StartDate { get; set; } = DateTime.Today.AddDays(1);

    [Required(ErrorMessage = "Крайната дата е задължителна.")]
    [DataType(DataType.Date)]
    [Display(Name = "До дата")]
    public DateTime EndDate { get; set; } = DateTime.Today.AddDays(3);

    [StringLength(500, ErrorMessage = "Бележките може да са най-много {1} символа.")]
    [Display(Name = "Бележки към заявката")]
    public string? Notes { get; set; }
}

/// <summary>Период, в който колата вече е заета.</summary>
public record BusyPeriod(DateTime Start, DateTime End);
