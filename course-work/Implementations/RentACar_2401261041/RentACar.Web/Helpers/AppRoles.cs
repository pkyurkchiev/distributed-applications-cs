namespace RentACar.Web.Helpers;

/// <summary>
/// Нивата на достъп:
///  Ниво 0 – Гост (не е влязъл) → само преглед (Read)
///  Ниво 1 – User             → + търсене, сортиране, страниране
///  Ниво 2 – Admin            → + създаване, редакция, изтриване и управление на правата
/// </summary>
public static class AppRoles
{
    public const string Admin = "Admin";
    public const string User = "User";

    public static readonly string[] All = { User, Admin };

    public static string DisplayName(string? role) => role switch
    {
        Admin => "Администратор",
        User => "Потребител",
        _ => "Без роля"
    };
}
