/* Sinh viên: Đoàn Như Ý
 * MSSV: 2123110511
 * Lớp: CCQ2311M
 * Ngày sửa: 30/05/2026
 * Mô tả: Controller quản lý thành viên
 */

using CMS.Data;
using CMS.Data.Entities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace CMS.Backend.Controllers
{
    [Authorize(Roles = "Admin")]
    public class UserController : Controller
    {
        private readonly ApplicationDbContext _context;

        public UserController(ApplicationDbContext context)
        {
            _context = context;
        }

        // Hiển thị danh sách thành viên
        [HttpGet]
        public IActionResult Index()
        {
            var users = _context.Users
                .OrderByDescending(user => user.Id)
                .ToList();

            return View(users);
        }

        // Hiển thị form thêm thành viên
        [HttpGet]
        public IActionResult Create()
        {
            return View();
        }

        // Xử lý thêm thành viên
        [HttpPost]
        [ValidateAntiForgeryToken]
        public IActionResult Create(User model)
        {
            model.Username = model.Username?.Trim() ?? string.Empty;
            model.FullName = model.FullName?.Trim() ?? string.Empty;

            if (string.IsNullOrWhiteSpace(model.Username))
            {
                ModelState.AddModelError(
                    nameof(model.Username),
                    "Vui lòng nhập tên đăng nhập."
                );
            }

            if (string.IsNullOrWhiteSpace(model.PasswordHash))
            {
                ModelState.AddModelError(
                    nameof(model.PasswordHash),
                    "Vui lòng nhập mật khẩu."
                );
            }

            bool usernameExists = _context.Users.Any(user =>
                user.Username == model.Username
            );

            if (usernameExists)
            {
                ModelState.AddModelError(
                    nameof(model.Username),
                    "Tên đăng nhập này đã tồn tại."
                );
            }

            if (!ModelState.IsValid)
            {
                return View(model);
            }

            // Mã hóa mật khẩu bằng BCrypt
            model.PasswordHash =
                global::BCrypt.Net.BCrypt.HashPassword(
                    model.PasswordHash
                );

            _context.Users.Add(model);
            _context.SaveChanges();

            TempData["SuccessMessage"] =
                "Thêm thành viên thành công.";

            return RedirectToAction(nameof(Index));
        }

        // Hiển thị form sửa thành viên
        [HttpGet]
        public IActionResult Edit(int id)
        {
            var user = _context.Users.Find(id);

            if (user == null)
            {
                return NotFound();
            }

            return View(user);
        }

        // Xử lý sửa thành viên
        [HttpPost]
        [ValidateAntiForgeryToken]
        public IActionResult Edit(
            User model,
            string? NewPassword
        )
        {
            ModelState.Remove(nameof(model.PasswordHash));

            var existingUser = _context.Users
                .FirstOrDefault(user => user.Id == model.Id);

            if (existingUser == null)
            {
                return NotFound();
            }

            string username =
                model.Username?.Trim() ?? string.Empty;

            if (string.IsNullOrWhiteSpace(username))
            {
                ModelState.AddModelError(
                    nameof(model.Username),
                    "Vui lòng nhập tên đăng nhập."
                );
            }

           
            bool usernameExists = _context.Users.Any(user =>
                user.Id != model.Id &&
                user.Username == username
            );

            if (usernameExists)
            {
                ModelState.AddModelError(
                    nameof(model.Username),
                    "Tên đăng nhập đã được sử dụng."
                );
            }


            if (!ModelState.IsValid)
            {
                return View(model);
            }

            existingUser.Username = username;
            existingUser.FullName =
                model.FullName?.Trim() ?? string.Empty;

            existingUser.Role = model.Role;

            // Chỉ đổi mật khẩu khi Admin nhập mật khẩu mới
            if (!string.IsNullOrWhiteSpace(NewPassword))
            {
                existingUser.PasswordHash =
                    global::BCrypt.Net.BCrypt.HashPassword(
                        NewPassword
                    );
            }

            _context.SaveChanges();

            TempData["SuccessMessage"] =
                "Cập nhật thành viên thành công.";

            return RedirectToAction(nameof(Index));
        }

        // Xóa thành viên
        [HttpGet]
        public IActionResult Delete(int id)
        {
            var user = _context.Users.Find(id);

            if (user == null)
            {
                return NotFound();
            }

            _context.Users.Remove(user);
            _context.SaveChanges();

            TempData["SuccessMessage"] =
                "Xóa thành viên thành công.";

            return RedirectToAction(nameof(Index));
        }
    }
}