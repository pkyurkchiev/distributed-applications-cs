using Microsoft.EntityFrameworkCore;
using RentACar.Web.Data;

namespace RentACar.Web.Services;

/// <summary>Общи заявки към базата за резервациите.</summary>
public static class ReservationQueries
{
    /// <summary>
    /// Проверява дали колата е заета (от неотказана резервация) за част от периода [start, end).
    /// </summary>
    public static Task<bool> IsCarBusyAsync(this ApplicationDbContext db, int carId, DateTime start, DateTime end, int excludeReservationId = 0)
    {
        var from = start.Date;
        var to = end.Date;

        return db.Reservations.AnyAsync(r =>
            r.CarId == carId &&
            r.Id != excludeReservationId &&
            r.Status != ReservationRules.Cancelled &&
            r.StartDate < to &&
            from < r.EndDate);
    }
}
