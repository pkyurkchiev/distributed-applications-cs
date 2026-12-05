using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace RentACar.Web.Models;

/// <summary>
/// Клиент, който наема автомобили.
/// Колони: Id, FirstName, LastName, Email, Phone, BirthDate, DrivingExperienceYears, DiscountPercent, IsVip
/// Типове: int, string, DateTime, double, bool
/// </summary>
public class Customer
{
    public int Id { get; set; }

    [Required(ErrorMessage = "Името е задължително.")]
    [StringLength(50, ErrorMessage = "Името може да е най-много {1} символа.")]
    [Display(Name = "Име")]
    public string FirstName { get; set; } = string.Empty;

    [Required(ErrorMessage = "Фамилията е задължителна.")]
    [StringLength(50, ErrorMessage = "Фамилията може да е най-много {1} символа.")]
    [Display(Name = "Фамилия")]
    public string LastName { get; set; } = string.Empty;

    [Required(ErrorMessage = "Имейлът е задължителен.")]
    [StringLength(100, ErrorMessage = "Имейлът може да е най-много {1} символа.")]
    [EmailAddress(ErrorMessage = "Невалиден имейл адрес.")]
    [Display(Name = "Имейл")]
    public string Email { get; set; } = string.Empty;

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

    [Range(0, 50, ErrorMessage = "Отстъпката трябва да е между {1} и {2} %.")]
    [Display(Name = "Отстъпка (%)")]
    public double DiscountPercent { get; set; }

    [Display(Name = "VIP клиент")]
    public bool IsVip { get; set; }

    // Връзка към потребителски профил (AspNetUsers), ако клиентът сам прави резервации от сайта.
    // null = клиентът е въведен ръчно от администратор.
    [StringLength(450)]
    public string? UserId { get; set; }

    public ICollection<Reservation> Reservations { get; set; } = new List<Reservation>();

    [NotMapped]
    public string FullName => $"{FirstName} {LastName}";
}
