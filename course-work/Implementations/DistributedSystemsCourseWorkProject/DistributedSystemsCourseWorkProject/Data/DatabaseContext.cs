using System.Text.Json;
using DistributedSystemsCourseWorkProject.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.ChangeTracking;

namespace DistributedSystemsCourseWorkProject.Data;

public class DatabaseContext(DbContextOptions<DatabaseContext> options) : DbContext(options)
{
    public DbSet<Product> Products => Set<Product>();
    public DbSet<Category> Categories => Set<Category>();
    public DbSet<ProductImage> ProductImages => Set<ProductImage>();
    public DbSet<User> Users => Set<User>();
    public DbSet<Order> Orders => Set<Order>();
    public DbSet<OrderItem> OrderItems => Set<OrderItem>();
    public DbSet<CartItem> CartItems => Set<CartItem>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Product>()
            .HasOne(p => p.Category)
            .WithMany(c => c.Products)
            .HasForeignKey(p => p.CategoryId)
            .OnDelete(DeleteBehavior.Restrict);
        
        modelBuilder.Entity<Product>()
            .HasOne(p => p.Image)
            .WithOne(c => c.Product)
            .HasForeignKey<ProductImage>(i => i.ProductId)
            .OnDelete(DeleteBehavior.Cascade);

        modelBuilder.Entity<Category>().HasData(
            new Category { Id = 1, Name = "Mice" },
            new Category { Id = 2, Name = "Keyboards" },
            new Category { Id = 3, Name = "Headphones" },
            new Category { Id = 4, Name = "Controllers" },
            new Category { Id = 5, Name = "Web cameras" },
            new Category { Id = 6, Name = "Microphones" },
            new Category { Id = 7, Name = "Motherboards" },
            new Category { Id = 8, Name = "Processors" },
            new Category { Id = 9, Name = "Video cards" },
            new Category { Id = 10, Name = "Memory" },
            new Category { Id = 11, Name = "Power supplies" },
            new Category { Id = 12, Name = "Hard drives" },
            new Category { Id = 13, Name = "External drives" },
            new Category { Id = 14, Name = "Games" }
        );
        
        modelBuilder.Entity<Product>()
            .Property(p => p.Specifications)
            .HasColumnType("jsonb")
            .HasConversion(
                v => v == null ? null : JsonSerializer.Serialize(v, (JsonSerializerOptions?)null),
                v => string.IsNullOrEmpty(v) 
                    ? null 
                    : JsonSerializer.Deserialize<Dictionary<string, string>>(v, (JsonSerializerOptions?)null)
            )
            .Metadata.SetValueComparer(new ValueComparer<Dictionary<string, string>>(
                (c1, c2) => JsonSerializer.Serialize(c1, (JsonSerializerOptions?)null) == JsonSerializer.Serialize(c2, (JsonSerializerOptions?)null),
                c => JsonSerializer.Serialize(c, (JsonSerializerOptions?)null).GetHashCode(),
                c => JsonSerializer.Deserialize<Dictionary<string, string>>(JsonSerializer.Serialize(c, (JsonSerializerOptions?)null), (JsonSerializerOptions?)null)!
            ));
        
        modelBuilder.Entity<User>(e =>
        {
            e.HasIndex(u => u.Username).IsUnique();
            e.HasIndex(u => u.Email).IsUnique();
            e.Property(u => u.Role).HasConversion<string>().HasMaxLength(16);
        });
        
        modelBuilder.Entity<Order>(e =>
        {
            e.HasOne(o => o.User).WithMany().HasForeignKey(o => o.UserId).OnDelete(DeleteBehavior.Restrict);
            e.HasIndex(o => o.CreatedAt);
            e.Property(o => o.Status).HasConversion<string>().HasMaxLength(16);
        });

        modelBuilder.Entity<OrderItem>(e =>
        {
            e.HasOne(i => i.Order).WithMany(o => o.Items).HasForeignKey(i => i.OrderId).OnDelete(DeleteBehavior.Cascade);
            e.HasOne(i => i.Product).WithMany().HasForeignKey(i => i.ProductId).OnDelete(DeleteBehavior.Restrict);
            e.Property(i => i.UnitPrice).HasPrecision(18, 2);
            e.ToTable(t => t.HasCheckConstraint("CK_OrderItems_Quantity_Positive", "\"Quantity\" > 0"));
        });
        
        modelBuilder.Entity<CartItem>(e =>
        {
            e.HasOne(c => c.User).WithMany().HasForeignKey(c => c.UserId).OnDelete(DeleteBehavior.Cascade);
            e.HasOne(c => c.Product).WithMany().HasForeignKey(c => c.ProductId).OnDelete(DeleteBehavior.Cascade);
            e.HasIndex(c => new { c.UserId, c.ProductId, c.UnitPrice }).IsUnique();
            e.ToTable(t => t.HasCheckConstraint("CK_CartItems_Quantity_Positive", "\"Quantity\" > 0"));
        });
    }
}