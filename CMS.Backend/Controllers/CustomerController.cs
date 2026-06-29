using CMS.Data;
using CMS.Data.Entities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace CMS.Backend.Controllers
{
    [Authorize(Roles = "Admin,Editor")]
    public class CustomerController : Controller
    {
        private readonly ApplicationDbContext _context;

        public CustomerController(ApplicationDbContext context)
        {
            _context = context;
        }

        // =========================
        // DANH SÁCH KHÁCH HÀNG
        // =========================
        [HttpGet]
        public async Task<IActionResult> Index()
        {
            var customers = await _context.Customers
                .OrderByDescending(customer => customer.Id)
                .ToListAsync();

            return View(customers);
        }

        // =========================
        // CHI TIẾT KHÁCH HÀNG
        // =========================
        [HttpGet]
        public async Task<IActionResult> Details(int id)
        {
            var customer = await _context.Customers
                .FirstOrDefaultAsync(customer => customer.Id == id);

            if (customer == null)
            {
                return NotFound();
            }

            return View(customer);
        }

        // =========================
        // THÊM KHÁCH HÀNG - GET
        // =========================
        [HttpGet]
        public IActionResult Create()
        {
            return View(new Customer());
        }

        // =========================
        // THÊM KHÁCH HÀNG - POST
        // =========================
        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> Create(Customer model)
        {
            var fullName = model.FullName?.Trim() ?? string.Empty;
            var email = model.Email?.Trim().ToLower() ?? string.Empty;
            var password = model.PasswordHash?.Trim() ?? string.Empty;

            if (string.IsNullOrWhiteSpace(fullName))
            {
                ModelState.AddModelError(
                    nameof(model.FullName),
                    "Vui lòng nhập họ tên khách hàng."
                );
            }

            if (string.IsNullOrWhiteSpace(email))
            {
                ModelState.AddModelError(
                    nameof(model.Email),
                    "Vui lòng nhập email khách hàng."
                );
            }

            if (string.IsNullOrWhiteSpace(password))
            {
                ModelState.AddModelError(
                    nameof(model.PasswordHash),
                    "Vui lòng nhập mật khẩu khách hàng."
                );
            }

            if (!string.IsNullOrWhiteSpace(email))
            {
                var emailExists = await _context.Customers
                    .AnyAsync(customer => customer.Email == email.ToLower() && customer.Id != model.Id); // THÊM ĐIỀU KIỆN NÀY VÀO

                if (emailExists)
                {
                    ModelState.AddModelError(
                        nameof(model.Email),
                        "Email khách hàng đã tồn tại."
                    );
                }
            }

            if (!ModelState.IsValid)
            {
                return View(model);
            }

            model.FullName = fullName;
            model.Email = email;

            model.Phone = string.IsNullOrWhiteSpace(model.Phone)
                ? null
                : model.Phone.Trim();

            model.Address = string.IsNullOrWhiteSpace(model.Address)
                ? null
                : model.Address.Trim();

            // Mã hóa mật khẩu
            model.PasswordHash = BCrypt.Net.BCrypt.HashPassword(password);

            _context.Customers.Add(model);
            await _context.SaveChangesAsync();

            TempData["SuccessMessage"] =
                "Thêm khách hàng thành công.";

            return RedirectToAction(nameof(Index));
        }

        // =========================
        // SỬA KHÁCH HÀNG - GET
        // =========================
        [HttpGet]
        public async Task<IActionResult> Edit(int id)
        {
            var customer = await _context.Customers
                .FirstOrDefaultAsync(customer => customer.Id == id);

            if (customer == null)
            {
                return NotFound();
            }

            // Không hiển thị mật khẩu cũ
            customer.PasswordHash = string.Empty;

            return View(customer);
        }

        // =========================
        // SỬA KHÁCH HÀNG - POST
        // =========================
        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> Edit(Customer model)
        {
            ModelState.Remove(nameof(model.PasswordHash));

            var fullName = model.FullName?.Trim() ?? string.Empty;
            var email = model.Email?.Trim().ToLower() ?? string.Empty;

            if (string.IsNullOrWhiteSpace(fullName))
            {
                ModelState.AddModelError(
                    nameof(model.FullName),
                    "Vui lòng nhập họ tên khách hàng."
                );
            }

            if (string.IsNullOrWhiteSpace(email))
            {
                ModelState.AddModelError(
                    nameof(model.Email),
                    "Vui lòng nhập email khách hàng."
                );
            }

            if (!string.IsNullOrWhiteSpace(email))
            {
                var emailExists = await _context.Customers
                    .AnyAsync(customer => customer.Email == email.ToLower());

                if (emailExists)
                {
                    ModelState.AddModelError(
                        nameof(model.Email),
                        "Email này đã được khách hàng khác sử dụng."
                    );
                }
            }

            if (!ModelState.IsValid)
            {
                return View(model);
            }

            var customer = await _context.Customers
                .FirstOrDefaultAsync(customer => customer.Id == model.Id);

            if (customer == null)
            {
                return NotFound();
            }

            customer.FullName = fullName;
            customer.Email = email;

            customer.Phone = string.IsNullOrWhiteSpace(model.Phone)
                ? null
                : model.Phone.Trim();

            customer.Address = string.IsNullOrWhiteSpace(model.Address)
                ? null
                : model.Address.Trim();

            // Chỉ đổi mật khẩu khi nhập mật khẩu mới
            if (!string.IsNullOrWhiteSpace(model.PasswordHash))
            {
                customer.PasswordHash =
                    BCrypt.Net.BCrypt.HashPassword(
                        model.PasswordHash.Trim()
                    );
            }

            await _context.SaveChangesAsync();

            TempData["SuccessMessage"] =
                "Cập nhật khách hàng thành công.";

            return RedirectToAction(nameof(Index));
        }

        // =========================
        // XÓA KHÁCH HÀNG
        // =========================
        [HttpGet]
        public async Task<IActionResult> Delete(int id)
        {
            var customer = await _context.Customers
                .FirstOrDefaultAsync(customer => customer.Id == id);

            if (customer == null)
            {
                return NotFound();
            }

            var hasOrders = await _context.Orders
                .AnyAsync(order => order.CustomerId == id);

            if (hasOrders)
            {
                TempData["ErrorMessage"] =
                    "Không thể xóa khách hàng vì khách hàng này đã có đơn hàng.";

                return RedirectToAction(nameof(Index));
            }

            _context.Customers.Remove(customer);
            await _context.SaveChangesAsync();

            TempData["SuccessMessage"] =
                "Xóa khách hàng thành công.";

            return RedirectToAction(nameof(Index));
        }
    }
}