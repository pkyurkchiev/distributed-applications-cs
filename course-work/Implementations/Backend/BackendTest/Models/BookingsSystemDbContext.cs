using System;
using System.Collections.Generic;
using Microsoft.EntityFrameworkCore;

namespace BackendTest.Models;

public partial class BookingsSystemDbContext : DbContext
{
    public BookingsSystemDbContext(DbContextOptions<BookingsSystemDbContext> options)
        : base(options)
    {
    }

    public virtual DbSet<AppUser> AppUsers { get; set; }

    public virtual DbSet<Booking> Bookings { get; set; }

    public virtual DbSet<BookingSeries> BookingSeries { get; set; }

    public virtual DbSet<Room> Rooms { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder
            .HasPostgresEnum("booking_status", new[] { "pending", "confirmed", "cancelled" })
            .HasPostgresEnum("user_role", new[] { "student", "staff", "admin" })
            .HasPostgresExtension("btree_gist");

        modelBuilder.Entity<AppUser>(entity =>
        {
            entity.HasKey(e => e.Id).HasName("app_user_pkey");

            entity.ToTable("app_user");

            entity.HasIndex(e => e.Email, "app_user_email_key").IsUnique();

            entity.HasIndex(e => e.Username, "app_user_username_key").IsUnique();

            entity.Property(e => e.Id)
                .UseIdentityAlwaysColumn()
                .HasColumnName("id");
            entity.Property(e => e.CreatedAt)
                .HasDefaultValueSql("now()")
                .HasColumnName("created_at");
            entity.Property(e => e.Email)
                .HasMaxLength(150)
                .HasColumnName("email");
            entity.Property(e => e.FullName)
                .HasMaxLength(100)
                .HasColumnName("full_name");
            entity.Property(e => e.IsActive)
                .HasDefaultValue(true)
                .HasColumnName("is_active");
            entity.Property(e => e.PasswordHash)
                .HasMaxLength(255)
                .HasColumnName("password_hash");
            entity.Property(e => e.Role)
                .HasMaxLength(20)
                .HasDefaultValueSql("'Student'::character varying")
                .HasColumnName("role");
            entity.Property(e => e.Username)
                .HasMaxLength(50)
                .HasColumnName("username");
        });

        modelBuilder.Entity<Booking>(entity =>
        {
            entity.HasKey(e => e.Id).HasName("booking_pkey");

            entity.ToTable("booking");

            entity.HasIndex(e => e.During, "booking_during_idx").HasMethod("gist");

            entity.HasIndex(e => new { e.RoomId, e.During }, "booking_no_overlap")
                .HasFilter("((status)::text <> 'cancelled'::text)")
                .HasMethod("gist");

            entity.HasIndex(e => new { e.RoomId, e.Status }, "booking_room_id_status_idx");

            entity.HasIndex(e => e.SeriesId, "booking_series_id_idx");

            entity.HasIndex(e => e.UserId, "booking_user_id_idx");

            entity.Property(e => e.Id)
                .UseIdentityAlwaysColumn()
                .HasColumnName("id");
            entity.Property(e => e.CreatedAt)
                .HasDefaultValueSql("now()")
                .HasColumnName("created_at");
            entity.Property(e => e.During)
                .HasComputedColumnSql("tstzrange(starts_at, ends_at, '[)'::text)", true)
                .HasColumnName("during");
            entity.Property(e => e.EndsAt).HasColumnName("ends_at");
            entity.Property(e => e.Purpose)
                .HasMaxLength(200)
                .HasColumnName("purpose");
            entity.Property(e => e.RoomId).HasColumnName("room_id");
            entity.Property(e => e.SeriesId).HasColumnName("series_id");
            entity.Property(e => e.StartsAt).HasColumnName("starts_at");
            entity.Property(e => e.Status)
                .HasMaxLength(20)
                .HasDefaultValueSql("'pending'::text")
                .HasColumnName("status");
            entity.Property(e => e.UserId).HasColumnName("user_id");

            entity.HasOne(d => d.Series).WithMany(p => p.Bookings)
                .HasForeignKey(d => d.SeriesId)
                .OnDelete(DeleteBehavior.Cascade)
                .HasConstraintName("booking_series_id_fkey");

            entity.HasOne(d => d.Series).WithMany(p => p.Bookings)
                .HasForeignKey(d => d.SeriesId)
                .OnDelete(DeleteBehavior.SetNull)
                .HasConstraintName("booking_series_id_fkey");

            entity.HasOne(d => d.User).WithMany(p => p.Bookings)
                .HasForeignKey(d => d.UserId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("booking_user_id_fkey");
        });

        modelBuilder.Entity<BookingSeries>(entity =>
        {
            entity.HasKey(e => e.Id).HasName("booking_series_pkey");

            entity.ToTable("booking_series");

            entity.Property(e => e.Id)
                .UseIdentityAlwaysColumn()
                .HasColumnName("id");
            entity.Property(e => e.CreatedAt)
                .HasDefaultValueSql("now()")
                .HasColumnName("created_at");
            entity.Property(e => e.CreatedBy).HasColumnName("created_by");
            entity.Property(e => e.EndTime)
                .HasDefaultValueSql("'10:00:00'::time without time zone")
                .HasColumnName("end_time");
            entity.Property(e => e.Occurrences).HasColumnName("occurrences");
            entity.Property(e => e.Purpose)
                .HasMaxLength(200)
                .HasColumnName("purpose");
            entity.Property(e => e.RecurPattern)
                .HasMaxLength(20)
                .HasColumnName("recur_pattern");
            entity.Property(e => e.RoomId).HasColumnName("room_id");
            entity.Property(e => e.StartTime)
                .HasDefaultValueSql("'09:00:00'::time without time zone")
                .HasColumnName("start_time");
            entity.Property(e => e.StartsOn).HasColumnName("starts_on");

            entity.HasOne(d => d.CreatedByNavigation).WithMany(p => p.BookingSeries)
                .HasForeignKey(d => d.CreatedBy)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("booking_series_created_by_fkey");

            entity.HasOne(d => d.Room).WithMany(p => p.BookingSeries)
                .HasForeignKey(d => d.RoomId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("booking_series_room_id_fkey");
        });

        modelBuilder.Entity<Room>(entity =>
        {
            entity.HasKey(e => e.Id).HasName("room_pkey");

            entity.ToTable("room");

            entity.HasIndex(e => e.Name, "room_name_key").IsUnique();

            entity.Property(e => e.Id)
                .UseIdentityAlwaysColumn()
                .HasColumnName("id");
            entity.Property(e => e.AreaSqm)
                .HasPrecision(6, 2)
                .HasColumnName("area_sqm");
            entity.Property(e => e.Capacity).HasColumnName("capacity");
            entity.Property(e => e.IsActive)
                .HasDefaultValue(true)
                .HasColumnName("is_active");
            entity.Property(e => e.Name)
                .HasMaxLength(50)
                .HasColumnName("name");
            entity.Property(e => e.Notes)
                .HasMaxLength(500)
                .HasColumnName("notes");
            entity.Property(e => e.RequiresApproval)
                .HasDefaultValue(false)
                .HasColumnName("requires_approval");
            entity.Property(e => e.RoomType)
                .HasMaxLength(30)
                .HasColumnName("room_type");
        });

        OnModelCreatingPartial(modelBuilder);
    }

    partial void OnModelCreatingPartial(ModelBuilder modelBuilder);
}
