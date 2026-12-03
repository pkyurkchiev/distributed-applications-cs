using HotelProject.Models;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;

namespace HotelProject.Data
{
    public class ApplicationDbContext(DbContextOptions<ApplicationDbContext> options)
        : IdentityDbContext(options)
    {
        public DbSet<Room> Rooms => Set<Room>();
        public DbSet<Guest> Guests => Set<Guest>();
        public DbSet<Reservation> Reservations => Set<Reservation>();

        protected override void OnModelCreating(ModelBuilder b)
        {
            base.OnModelCreating(b);
            b.Entity<Reservation>().HasOne(r => r.Room).WithMany(x => x.Reservations)
                .HasForeignKey(r => r.RoomId).OnDelete(DeleteBehavior.Restrict);
            b.Entity<Reservation>().HasOne(r => r.Guest).WithMany(x => x.Reservations)
                .HasForeignKey(r => r.GuestId).OnDelete(DeleteBehavior.Restrict);
        }
    }
}