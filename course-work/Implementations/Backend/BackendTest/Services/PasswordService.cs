using BackendTest.Models;
using Microsoft.AspNetCore.Identity;

namespace BackendTest.Services;

public class PasswordService
{
    private readonly IPasswordHasher<AppUser> _hasher = new PasswordHasher<AppUser>();

    public string Hash(AppUser user, string plainPassword)
    {
        return _hasher.HashPassword(user, plainPassword);
    }

    public bool Verify(AppUser user, string plainPassword)
    {
        if (string.IsNullOrEmpty(user.PasswordHash) || user.PasswordHash == "NEEDS_SETUP")
            return false;

        var result = _hasher.VerifyHashedPassword(user, user.PasswordHash, plainPassword);
        return result == PasswordVerificationResult.Success
               || result == PasswordVerificationResult.SuccessRehashNeeded;
    }
}