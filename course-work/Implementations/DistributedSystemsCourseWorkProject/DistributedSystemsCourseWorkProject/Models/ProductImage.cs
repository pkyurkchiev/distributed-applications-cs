namespace DistributedSystemsCourseWorkProject.Models;

public class ProductImage
{
    public long Id { get; set; }
    public long ProductId { get; set; }
    public Product Product { get; set; } = null!;
    public byte[] Data { get; set; } = Array.Empty<byte>();
}