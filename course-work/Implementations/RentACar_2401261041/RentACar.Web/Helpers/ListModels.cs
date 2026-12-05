namespace RentACar.Web.Helpers;

/// <summary>Данни за линк за сортиране в заглавие на колона.</summary>
public record SortLinkModel(
    string Title,
    string Key,
    string? CurrentSort,
    Dictionary<string, string> Filters,
    bool Enabled,
    bool IsDefault = false);

/// <summary>Данни за бутоните за страниране.</summary>
public record PagerModel(
    int PageIndex,
    int TotalPages,
    int TotalCount,
    string? CurrentSort,
    Dictionary<string, string> Filters,
    bool Enabled);
