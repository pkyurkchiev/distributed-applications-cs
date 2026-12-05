using RentACar.Web.Services;

namespace RentACar.Tests;

public class ReservationRulesTests
{
    [Fact]
    public void CalculateDays_ThreeDayRental_ReturnsThree()
    {
        var days = ReservationRules.CalculateDays(new DateTime(2026, 5, 1), new DateTime(2026, 5, 4));
        Assert.Equal(3, days);
    }

    [Fact]
    public void CalculateDays_SameDay_ReturnsMinimumOneDay()
    {
        var day = new DateTime(2026, 5, 1);
        Assert.Equal(1, ReservationRules.CalculateDays(day, day));
    }

    [Fact]
    public void CalculateTotal_NoDiscount_IsPriceTimesDays()
    {
        var total = ReservationRules.CalculateTotal(40m, new DateTime(2026, 5, 1), new DateTime(2026, 5, 6), 0);
        Assert.Equal(200m, total);
    }

    [Fact]
    public void CalculateTotal_WithDiscount_AppliesPercent()
    {
        // 50 € × 4 дни = 200 €, −10% = 180 €
        var total = ReservationRules.CalculateTotal(50m, new DateTime(2026, 5, 1), new DateTime(2026, 5, 5), 10);
        Assert.Equal(180m, total);
    }

    [Theory]
    [InlineData(33.33, 3, 15, 84.99)]   // 99.99 − 15% = 84.9915 → 84.99
    [InlineData(25, 7, 0, 175)]
    [InlineData(120, 2, 50, 120)]
    public void CalculateTotal_VariousInputs_RoundsToTwoDecimals(double price, int days, double discount, double expected)
    {
        var start = new DateTime(2026, 6, 1);
        var total = ReservationRules.CalculateTotal((decimal)price, start, start.AddDays(days), discount);
        Assert.Equal((decimal)expected, total);
    }

    [Fact]
    public void CalculateTotal_EndBeforeStart_Throws()
    {
        Assert.Throws<ArgumentException>(() =>
            ReservationRules.CalculateTotal(30m, new DateTime(2026, 5, 10), new DateTime(2026, 5, 1), 0));
    }

    [Fact]
    public void CalculateTotal_InvalidDiscount_Throws()
    {
        Assert.Throws<ArgumentException>(() =>
            ReservationRules.CalculateTotal(30m, new DateTime(2026, 5, 1), new DateTime(2026, 5, 2), 150));
    }

    [Fact]
    public void Overlaps_IntersectingPeriods_ReturnsTrue()
    {
        Assert.True(ReservationRules.Overlaps(
            new DateTime(2026, 5, 1), new DateTime(2026, 5, 5),
            new DateTime(2026, 5, 4), new DateTime(2026, 5, 8)));
    }

    [Fact]
    public void Overlaps_SeparatePeriods_ReturnsFalse()
    {
        Assert.False(ReservationRules.Overlaps(
            new DateTime(2026, 5, 1), new DateTime(2026, 5, 3),
            new DateTime(2026, 5, 10), new DateTime(2026, 5, 12)));
    }

    [Fact]
    public void Overlaps_ReturnDayEqualsNextPickupDay_ReturnsFalse()
    {
        // Колата се връща на 5-ти и следващият клиент я взима на 5-ти – това е позволено
        Assert.False(ReservationRules.Overlaps(
            new DateTime(2026, 5, 1), new DateTime(2026, 5, 5),
            new DateTime(2026, 5, 5), new DateTime(2026, 5, 8)));
    }

    [Fact]
    public void Statuses_ContainsCancelled()
    {
        Assert.Contains(ReservationRules.Cancelled, ReservationRules.Statuses);
    }
}
