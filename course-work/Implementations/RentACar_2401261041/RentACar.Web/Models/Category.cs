using System.ComponentModel.DataAnnotations;
using Microsoft.EntityFrameworkCore;

namespace RentACar.Web.Models;

/// <summary>
/// Категория автомобили (Икономичен, SUV, Ван...).
/// Колони: Id, Name, Description, SeatsCount, DepositAmount, IsActive, CreatedOn
/// Типове: int, string, decimal, bool, DateTime
/// </summary>
public class Category
{
    public int Id { get; set; }

    [Required(ErrorMessage = "Името е задължително.")]
    [StringLength(50, ErrorMessage = "Името може да е най-много {1} символа.")]
    [Display(Name = "Име")]
    public string Name { get; set; } = string.Empty;

    [StringLength(500, ErrorMessage = "Описанието може да е най-много {1} символа.")]
    [Display(Name = "Описание")]
    public string? Description { get; set; }

    [Range(2, 9, ErrorMessage = "Броят места трябва да е между {1} и {2}.")]
    [Display(Name = "Брой места")]
    public int SeatsCount { get; set; } = 5;

    [Range(0, 10000, ErrorMessage = "Депозитът трябва да е между {1} и {2} €.")]
    [Precision(10, 2)]
    [Display(Name = "Депозит (€)")]
    public decimal DepositAmount { get; set; }

    [Display(Name = "Активна")]
    public bool IsActive { get; set; } = true;

    [DataType(DataType.Date)]
    [Display(Name = "Създадена на")]
    public DateTime CreatedOn { get; set; } = DateTime.Today;

    // Връзка 1 към много: една категория има много коли
    public ICollection<Car> Cars { get; set; } = new List<Car>();
}
