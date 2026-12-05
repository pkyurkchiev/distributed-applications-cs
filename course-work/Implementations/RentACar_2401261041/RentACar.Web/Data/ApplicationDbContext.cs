using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;
using RentACar.Web.Models;

namespace RentACar.Web.Data;

/// <summary>
/// Връзката с базата данни. Наследява IdentityDbContext, за да включи
/// и таблиците за потребители и роли (AspNetUsers, AspNetRoles...).
/// </summary>
public class ApplicationDbContext : IdentityDbContext<IdentityUser, IdentityRole, string>
{
    public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options) : base(options)
    {
    }

    public DbSet<Category> Categories => Set<Category>();
    public DbSet<Car> Cars => Set<Car>();
    public DbSet<Customer> Customers => Set<Customer>();
    public DbSet<Reservation> Reservations => Set<Reservation>();

    protected override void OnModelCreating(ModelBuilder builder)
    {
        base.OnModelCreating(builder);

        // Category 1 --- * Car  (не позволяваме да се изтрие категория, която има коли)
        builder.Entity<Car>()
            .HasOne(c => c.Category)
            .WithMany(cat => cat.Cars)
            .HasForeignKey(c => c.CategoryId)
            .OnDelete(DeleteBehavior.Restrict);

        // Car 1 --- * Reservation
        builder.Entity<Reservation>()
            .HasOne(r => r.Car)
            .WithMany(c => c.Reservations)
            .HasForeignKey(r => r.CarId)
            .OnDelete(DeleteBehavior.Restrict);

        // Customer 1 --- * Reservation
        builder.Entity<Reservation>()
            .HasOne(r => r.Customer)
            .WithMany(c => c.Reservations)
            .HasForeignKey(r => r.CustomerId)
            .OnDelete(DeleteBehavior.Restrict);

        // Имейлът на клиента е уникален
        builder.Entity<Customer>()
            .HasIndex(c => c.Email)
            .IsUnique();

        // Customer 0..1 --- 1 IdentityUser (един потребител = най-много един клиентски профил)
        builder.Entity<Customer>()
            .HasOne<IdentityUser>()
            .WithMany()
            .HasForeignKey(c => c.UserId)
            .OnDelete(DeleteBehavior.SetNull);

        builder.Entity<Customer>()
            .HasIndex(c => c.UserId)
            .IsUnique();
    }
}
