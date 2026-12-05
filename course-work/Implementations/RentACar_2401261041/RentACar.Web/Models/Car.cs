using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Microsoft.EntityFrameworkCore;

namespace RentACar.Web.Models;

/// <summary>
/// Автомобил за наем.
/// Колони: Id, Brand, Model, Year, PricePerDay, Mileage, FuelType, IsAvailable, RegistrationDate, ImagePath, CategoryId
/// Типове: int, string, decimal, long, bool, DateTime
/// </summary>
public class Car
{
    public int Id { get; set; }

    [Required(ErrorMessage = "Марката е задължителна.")]
    [StringLength(50, ErrorMessage = "Марката може да е най-много {1} символа.")]
    [Display(Name = "Марка")]
    public string Brand { get; set; } = string.Empty;

    [Required(ErrorMessage = "Моделът е задължителен.")]
    [StringLength(50, ErrorMessage = "Моделът може да е най-много {1} символа.")]
    [Display(Name = "Модел")]
    public string Model { get; set; } = string.Empty;

    [Range(1990, 2030, ErrorMessage = "Годината трябва да е между {1} и {2}.")]
    [Display(Name = "Година")]
    public int Year { get; set; }

    [Required(ErrorMessage = "Цената е задължителна.")]
    [Range(1, 5000, ErrorMessage = "Цената на ден трябва да е между {1} и {2} €.")]
    [Precision(10, 2)]
    [Display(Name = "Цена на ден (€)")]
    public decimal PricePerDay { get; set; }

    [Range(0d, 2000000d, ErrorMessage = "Пробегът трябва да е между {1} и {2} км.")]
    [Display(Name = "Пробег (км)")]
    public long Mileage { get; set; }

    [Required(ErrorMessage = "Горивото е задължително.")]
    [StringLength(20, ErrorMessage = "Горивото може да е най-много {1} символа.")]
    [Display(Name = "Гориво")]
    public string FuelType { get; set; } = string.Empty;

    [Display(Name = "Наличен за наем")]
    public bool IsAvailable { get; set; } = true;

    [DataType(DataType.Date)]
    [Display(Name = "Дата на регистрация")]
    public DateTime RegistrationDate { get; set; } = DateTime.Today;

    [StringLength(260)]
    [Display(Name = "Снимка")]
    public string? ImagePath { get; set; }

    [Display(Name = "Категория")]
    [Range(1, int.MaxValue, ErrorMessage = "Изберете категория.")]
    public int CategoryId { get; set; }

    public Category? Category { get; set; }

    public ICollection<Reservation> Reservations { get; set; } = new List<Reservation>();

    [NotMapped]
    public string DisplayName => $"{Brand} {Model} ({Year})";
}
