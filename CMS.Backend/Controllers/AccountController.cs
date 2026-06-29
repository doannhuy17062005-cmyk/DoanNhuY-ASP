using BCrypt.Net; // Thư viện BCrypt.Net-Next thường dùng namespace này
using CMS.Data;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;
using Microsoft.EntityFrameworkCore;

namespace CMS.Backend.Controllers
{
    public class AccountController : Controller
    {
        private readonly ApplicationDbContext _context;

        public AccountController(ApplicationDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public IActionResult Login()
        {
            return View();
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> Login(
    string username,
    string password
)
        {
            if (
                string.IsNullOrWhiteSpace(username) ||
                string.IsNullOrWhiteSpace(password)
            )
            {
                ViewBag.Error =
                    "Vui lòng nhập đầy đủ thông tin!";

                return View();
            }

            string normalizedUsername =
                username.Trim();

            var user = await _context.Users
                .FirstOrDefaultAsync(u =>
                    u.Username == normalizedUsername
                );

            if (user == null)
            {
                ViewBag.Error =
                    "Tên đăng nhập hoặc mật khẩu không đúng!";

                return View();
            }

            bool passwordValid = false;

            try
            {
                if (!string.IsNullOrWhiteSpace(user.PasswordHash))
                {
                    passwordValid =
                        BCrypt.Net.BCrypt.Verify(
                            password,
                            user.PasswordHash
                        );
                }
            }
            catch
            {
                passwordValid = false;
            }

            if (!passwordValid)
            {
                ViewBag.Error =
                    "Tên đăng nhập hoặc mật khẩu không đúng!";

                return View();
            }

            var claims = new List<Claim>
    {
        new Claim(
            ClaimTypes.Name,
            user.Username
        ),

        new Claim(
            ClaimTypes.Role,
            user.Role
        ),

        new Claim(
            "FullName",
            user.FullName ?? user.Username
        )
    };

            var claimsIdentity =
                new ClaimsIdentity(
                    claims,
                    CookieAuthenticationDefaults
                        .AuthenticationScheme
                );

            var claimsPrincipal =
                new ClaimsPrincipal(
                    claimsIdentity
                );

            await HttpContext.SignInAsync(
                CookieAuthenticationDefaults
                    .AuthenticationScheme,
                claimsPrincipal
            );

            return RedirectToAction(
                "Index",
                "Dashboard"
            );
        }

        [HttpGet]
        public async Task<IActionResult> Logout()
        {
            await HttpContext.SignOutAsync(
                CookieAuthenticationDefaults.AuthenticationScheme
            );

            return RedirectToAction("Login", "Account");
        }

        [HttpGet]
        public IActionResult AccessDenied()
        {
            return View();
        }
    }
}
