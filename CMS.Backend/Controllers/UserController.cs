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
            model.Username =
                model.Username?.Trim() ??
                string.Empty;

            model.FullName =
                model.FullName?.Trim() ??
                string.Empty;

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

            bool usernameExists =
                _context.Users.Any(user =>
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

            model.PasswordHash =
                BCrypt.Net.BCrypt.HashPassword(
                    model.PasswordHash
                );

            _context.Users.Add(model);
            _context.SaveChanges();

            TempData["SuccessMessage"] =
                "Thêm thành viên thành công.";

            return RedirectToAction(nameof(Index));
        }

        // Hiển thị form sửa thành viên
        // Hiển thị trang sửa thành viên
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

        // Xử lý cập nhật thành viên
        [HttpPost]
        [ValidateAntiForgeryToken]
        public IActionResult Edit(
            int id,
            User model,
            string? newPassword
        )
        {
            if (id != model.Id)
            {
                return BadRequest();
            }

            var user = _context.Users.Find(id);

            if (user == null)
            {
                return NotFound();
            }

            model.Username =
                model.Username?.Trim() ?? string.Empty;

            model.FullName =
                model.FullName?.Trim() ?? string.Empty;

            if (string.IsNullOrWhiteSpace(model.Username))
            {
                ModelState.AddModelError(
                    nameof(model.Username),
                    "Vui lòng nhập tên đăng nhập."
                );
            }

            bool usernameExists =
                _context.Users.Any(u =>
                    u.Username == model.Username &&
                    u.Id != id
                );

            if (usernameExists)
            {
                ModelState.AddModelError(
                    nameof(model.Username),
                    "Tên đăng nhập này đã tồn tại."
                );
            }

            // Không kiểm tra PasswordHash cũ trong form Edit
            ModelState.Remove(nameof(model.PasswordHash));

            if (!ModelState.IsValid)
            {
                return View(model);
            }

            user.Username = model.Username;
            user.FullName = model.FullName;
            user.Role = model.Role;

            // Chỉ đổi mật khẩu khi người dùng nhập mật khẩu mới
            if (!string.IsNullOrWhiteSpace(newPassword))
            {
                user.PasswordHash =
                    BCrypt.Net.BCrypt.HashPassword(
                        newPassword
                    );
            }

            _context.SaveChanges();

            TempData["SuccessMessage"] =
                "Cập nhật thành viên thành công.";

            return RedirectToAction(nameof(Index));
        }
        // Xóa thành viên
        [HttpPost]
        [ValidateAntiForgeryToken]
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