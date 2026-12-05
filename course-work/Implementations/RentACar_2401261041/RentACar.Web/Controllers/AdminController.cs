using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using RentACar.Web.Data;
using RentACar.Web.Helpers;
using RentACar.Web.ViewModels;

namespace RentACar.Web.Controllers;

/// <summary>
/// Изглед за управление на правата – достъпен САМО за администратори.
/// </summary>
[Authorize(Roles = AppRoles.Admin)]
public class AdminController : Controller
{
    private const int PageSize = 10;
    private readonly ApplicationDbContext _context;
    private readonly UserManager<IdentityUser> _userManager;

    public AdminController(ApplicationDbContext context, UserManager<IdentityUser> userManager)
    {
        _context = context;
        _userManager = userManager;
    }

    // GET: /Admin/Users?searchEmail=...&roleFilter=...&sortOrder=...&pageNumber=...
    public async Task<IActionResult> Users(string? searchEmail, string? roleFilter, string? sortOrder, int? pageNumber)
    {
        IQueryable<IdentityUser> query = _context.Users.AsNoTracking();

        // Критерий 1: имейл
        if (!string.IsNullOrWhiteSpace(searchEmail))
            query = query.Where(u => u.Email != null && u.Email.Contains(searchEmail));

        // Критерий 2: роля
        if (!string.IsNullOrWhiteSpace(roleFilter))
        {
            if (roleFilter == "none")
            {
                query = query.Where(u => !_context.UserRoles.Any(ur => ur.UserId == u.Id));
            }
            else
            {
                var roleId = await _context.Roles
                    .Where(r => r.Name == roleFilter)
                    .Select(r => r.Id)
                    .FirstOrDefaultAsync();
                query = query.Where(u => _context.UserRoles.Any(ur => ur.UserId == u.Id && ur.RoleId == roleId));
            }
        }

        query = sortOrder switch
        {
            "email_desc" => query.OrderByDescending(u => u.Email),
            _ => query.OrderBy(u => u.Email)
        };

        var page = await PaginatedList<IdentityUser>.CreateAsync(query, pageNumber ?? 1, PageSize);
        var currentUserId = _userManager.GetUserId(User);

        var rows = new List<UserRoleViewModel>();
        foreach (var user in page)
        {
            var roles = await _userManager.GetRolesAsync(user);
            rows.Add(new UserRoleViewModel
            {
                Id = user.Id,
                Email = user.Email ?? user.UserName ?? "",
                Role = roles.Contains(AppRoles.Admin) ? AppRoles.Admin : roles.FirstOrDefault(),
                IsCurrentUser = user.Id == currentUserId
            });
        }

        var filters = new Dictionary<string, string>();
        if (!string.IsNullOrWhiteSpace(searchEmail)) filters["searchEmail"] = searchEmail;
        if (!string.IsNullOrWhiteSpace(roleFilter)) filters["roleFilter"] = roleFilter;

        ViewData["Filters"] = filters;
        ViewData["CurrentSort"] = sortOrder;
        ViewData["Pager"] = new PagerModel(page.PageIndex, page.TotalPages, page.TotalCount, sortOrder, filters, true);

        return View(rows);
    }

    // POST: /Admin/SetRole – смяна на ролята (User ↔ Admin)
    [HttpPost]
    [ValidateAntiForgeryToken]
    public async Task<IActionResult> SetRole(string id, string role)
    {
        if (!AppRoles.All.Contains(role))
        {
            TempData["Error"] = "Невалидна роля.";
            return RedirectToAction(nameof(Users));
        }

        var user = await _userManager.FindByIdAsync(id);
        if (user == null) return NotFound();

        if (user.Id == _userManager.GetUserId(User) && role != AppRoles.Admin)
        {
            TempData["Error"] = "Не можете да премахнете собствените си администраторски права.";
            return RedirectToAction(nameof(Users));
        }

        var currentRoles = await _userManager.GetRolesAsync(user);
        await _userManager.RemoveFromRolesAsync(user, currentRoles);
        await _userManager.AddToRoleAsync(user, role);

        TempData["Success"] = $"Ролята на {user.Email} е сменена на „{AppRoles.DisplayName(role)}“.";
        return RedirectToAction(nameof(Users));
    }

    // POST: /Admin/DeleteUser – изтриване на потребител
    [HttpPost]
    [ValidateAntiForgeryToken]
    public async Task<IActionResult> DeleteUser(string id)
    {
        var user = await _userManager.FindByIdAsync(id);
        if (user == null) return NotFound();

        if (user.Id == _userManager.GetUserId(User))
        {
            TempData["Error"] = "Не можете да изтриете собствения си профил.";
            return RedirectToAction(nameof(Users));
        }

        await _userManager.DeleteAsync(user);
        TempData["Success"] = $"Потребителят {user.Email} е изтрит.";
        return RedirectToAction(nameof(Users));
    }
}
