using Microsoft.EntityFrameworkCore;

namespace RentACar.Web.Helpers;

/// <summary>
/// Списък с информация за странирането (текуща страница, общо страници).
/// </summary>
public class PaginatedList<T> : List<T>
{
    public int PageIndex { get; }
    public int TotalPages { get; }
    public int TotalCount { get; }

    public PaginatedList(List<T> items, int count, int pageIndex, int pageSize)
    {
        PageIndex = pageIndex;
        TotalCount = count;
        TotalPages = pageSize <= 0 ? 1 : (int)Math.Ceiling(count / (double)pageSize);
        AddRange(items);
    }

    public bool HasPreviousPage => PageIndex > 1;
    public bool HasNextPage => PageIndex < TotalPages;

    /// <summary>Взима само записите за дадената страница от базата.</summary>
    public static async Task<PaginatedList<T>> CreateAsync(IQueryable<T> source, int pageIndex, int pageSize)
    {
        var count = await source.CountAsync();
        var totalPages = Math.Max(1, (int)Math.Ceiling(count / (double)pageSize));
        pageIndex = Math.Clamp(pageIndex, 1, totalPages);

        var items = await source
            .Skip((pageIndex - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync();

        return new PaginatedList<T>(items, count, pageIndex, pageSize);
    }

    /// <summary>За гости: всички записи на една "страница" (без странициране).</summary>
    public static async Task<PaginatedList<T>> AllAsync(IQueryable<T> source)
    {
        var items = await source.ToListAsync();
        return new PaginatedList<T>(items, items.Count, 1, items.Count);
    }
}
