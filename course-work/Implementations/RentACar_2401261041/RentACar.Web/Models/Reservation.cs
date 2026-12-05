using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Microsoft.EntityFrameworkCore;

namespace RentACar.Web.Models;

/// <summary>
/// Резервация: свързва клиент с автомобил за период от време.
/// Колони: Id, StartDate, EndDate, TotalPrice, Status, Notes, CreatedOn, CarId, CustomerId
/// Типове: int, DateTime, decimal, string
/// </summary>
public class Reservation
{
    public int Id { get; set; }

    [Required(ErrorMessage = "Началната дата е задължителна.")]
    [DataType(DataType.Date)]
    [Display(Name = "От дата")]
    public DateTime StartDate { get; set; } = DateTime.Today;

    [Required(ErrorMessage = "Крайната дата е задължителна.")]
    [DataType(DataType.Date)]
    [Display(Name = "До дата")]
    public DateTime EndDate { get; set; } = DateTime.Today.AddDays(1);

    // Изчислява се автоматично на сървъра (цена на ден × дни − отстъпка)
    [Precision(10, 2)]
    [Display(Name = "Обща цена (€)")]
    public decimal TotalPrice { get; set; }

    [Required(ErrorMessage = "Статусът е задължителен.")]
    [StringLength(20, ErrorMessage = "Статусът може да е най-много {1} символа.")]
    [Display(Name = "Статус")]
    public string Status { get; set; } = "Чакаща";

    [StringLength(500, ErrorMessage = "Бележките може да са най-много {1} символа.")]
    [Display(Name = "Бележки")]
    public string? Notes { get; set; }

    [Display(Name = "Създадена на")]
    public DateTime CreatedOn { get; set; } = DateTime.Now;

    [Display(Name = "Автомобил")]
    [Range(1, int.MaxValue, ErrorMessage = "Изберете автомобил.")]
    public int CarId { get; set; }
    public Car? Car { get; set; }

    [Display(Name = "Клиент")]
    [Range(1, int.MaxValue, ErrorMessage = "Изберете клиент.")]
    public int CustomerId { get; set; }
    public Customer? Customer { get; set; }

    [NotMapped]
    [Display(Name = "Дни")]
    public int Days => Math.Max(1, (EndDate.Date - StartDate.Date).Days);
}
