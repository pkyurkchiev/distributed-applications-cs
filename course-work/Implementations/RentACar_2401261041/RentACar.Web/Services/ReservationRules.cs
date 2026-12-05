namespace RentACar.Web.Services;

/// <summary>
/// Бизнес правила за резервациите. Отделени са в статичен клас,
/// за да могат лесно да се тестват с Unit тестове.
/// </summary>
public static class ReservationRules
{
    public const string Pending = "Чакаща";
    public const string Confirmed = "Потвърдена";
    public const string Completed = "Завършена";
    public const string Cancelled = "Отказана";

    public static readonly string[] Statuses = { Pending, Confirmed, Completed, Cancelled };

    public static readonly string[] FuelTypes = { "Бензин", "Дизел", "Хибрид", "Електрически", "Газ" };

    /// <summary>Брой дни наем (минимум 1).</summary>
    public static int CalculateDays(DateTime start, DateTime end)
        => Math.Max(1, (end.Date - start.Date).Days);

    /// <summary>
    /// Обща цена = цена на ден × брой дни − отстъпка на клиента (%).
    /// </summary>
    public static decimal CalculateTotal(decimal pricePerDay, DateTime start, DateTime end, double discountPercent)
    {
        if (end.Date < start.Date)
            throw new ArgumentException("Крайната дата не може да е преди началната.");
        if (pricePerDay < 0)
            throw new ArgumentException("Цената не може да е отрицателна.");
        if (discountPercent < 0 || discountPercent > 100)
            throw new ArgumentException("Отстъпката трябва да е между 0 и 100%.");

        var days = CalculateDays(start, end);
        var total = pricePerDay * days;
        var discount = total * (decimal)discountPercent / 100m;
        return Math.Round(total - discount, 2);
    }

    /// <summary>
    /// Проверява дали два периода се застъпват.
    /// Връщането на колата в деня, в който някой друг я взима, НЕ е застъпване.
    /// </summary>
    public static bool Overlaps(DateTime aStart, DateTime aEnd, DateTime bStart, DateTime bEnd)
        => aStart.Date < bEnd.Date && bStart.Date < aEnd.Date;
}
