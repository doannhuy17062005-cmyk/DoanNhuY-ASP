using Microsoft.AspNetCore.Http;
using System;
using System.IO;
using CMS.Data;
using CMS.Data.Entities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

using System.Linq;
using System.Threading.Tasks;

namespace CMS.Backend.Controllers
{
    [Authorize(Roles = "Admin,Editor")]
    public class CategoriesProductController(
        ApplicationDbContext context
    ) : Controller
    {
        private readonly ApplicationDbContext _context = context;

        [HttpGet]
        public IActionResult GetAll()
        {
            var categories = _context.CategoriesProducts
                .OrderBy(c => c.Name)
                .Select(c => new
                {
                    c.Id,
                    c.Name,
                    c.Description,
                    c.ImageUrl
                })
                .ToList();

            return Ok(categories);
        }
        // Hiển thị danh sách danh mục sản phẩm
        [HttpGet]
        public IActionResult Index()
        {
            var categories = _context.CategoriesProducts
                .AsNoTracking()
                .OrderByDescending(c => c.Id)
                .ToList();

            return View(categories);
        }

        // Hiển thị trang thêm danh mục
        [HttpGet]
        public IActionResult Create()
        {
            return View();
        }

        // Xử lý thêm danh mục
        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> Create(CategoryProduct model, IFormFile? uploadImage)
        {
            if (!ModelState.IsValid) return View(model);

            string categoryName = model.Name.Trim();

            bool categoryExists = await _context.CategoriesProducts.AnyAsync(c =>
                EF.Functions.Collate(c.Name, "SQL_Latin1_General_CP1_CI_AS") == categoryName
            );

            if (categoryExists)
            {
                ModelState.AddModelError(nameof(model.Name), "Tên danh mục sản phẩm đã tồn tại.");
                return View(model);
            }

            model.Name = categoryName;
            model.Description = model.Description?.Trim();

            if (uploadImage != null && uploadImage.Length > 0)
            {
                model.ImageUrl = await SaveCategoryImageAsync(uploadImage);
            }

            _context.CategoriesProducts.Add(model);
            await _context.SaveChangesAsync();

            TempData["SuccessMessage"] = "Thêm danh mục sản phẩm thành công.";
            return RedirectToAction(nameof(Index));
        }

        // Xem chi tiết danh mục
        [HttpGet]
        public IActionResult Details(int id)
        {
            var category = _context.CategoriesProducts
                .AsNoTracking()
                .FirstOrDefault(c => c.Id == id);

            if (category == null)
            {
                return NotFound();
            }

            return View(category);
        }

        // Hiển thị trang sửa danh mục
        [HttpGet]
        public IActionResult Edit(int id)
        {
            var category =
                _context.CategoriesProducts.Find(id);

            if (category == null)
            {
                return NotFound();
            }

            return View(category);
        }

        // Xử lý sửa danh mục
        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> Edit(int id, CategoryProduct model, IFormFile? uploadImage)
        {
            if (id != model.Id) return NotFound();

            var category = await _context.CategoriesProducts.FindAsync(id);
            if (category == null) return NotFound();

            if (!ModelState.IsValid) return View(model);

            category.Name = model.Name;
            category.Description = model.Description;

            if (uploadImage != null && uploadImage.Length > 0)
            {
                category.ImageUrl = await SaveCategoryImageAsync(uploadImage);
            }

            await _context.SaveChangesAsync();
            return RedirectToAction(nameof(Index));
        }

        // Xóa danh mục sản phẩm
        [HttpGet]
        public IActionResult Delete(int id)
        {
            var category =
                _context.CategoriesProducts.Find(id);

            if (category == null)
            {
                return NotFound();
            }

            bool hasProducts = _context.Products
                .Any(p => p.CategoryProductId == id);

            if (hasProducts)
            {
                TempData["ErrorMessage"] =
                    "Không thể xóa danh mục vì đang có sản phẩm thuộc danh mục này.";

                return RedirectToAction(nameof(Index));
            }

            _context.CategoriesProducts.Remove(category);
            _context.SaveChanges();

            TempData["SuccessMessage"] =
                "Xóa danh mục sản phẩm thành công.";

            return RedirectToAction(nameof(Index));
        }

        private async Task<string> SaveCategoryImageAsync(IFormFile uploadImage)
        {
            var extension = Path.GetExtension(uploadImage.FileName).ToLowerInvariant();
            var allowedExtensions = new[] { ".jpg", ".jpeg", ".png", ".webp" };

            if (!allowedExtensions.Contains(extension))
            {
                throw new InvalidOperationException("Chỉ chấp nhận ảnh JPG, JPEG, PNG hoặc WEBP.");
            }

            if (uploadImage.Length > 5 * 1024 * 1024)
            {
                throw new InvalidOperationException("Dung lượng ảnh không được vượt quá 5MB.");
            }

            var folder = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot", "uploads", "categories");

            if (!Directory.Exists(folder))
            {
                Directory.CreateDirectory(folder);
            }

            var fileName = $"{Guid.NewGuid():N}{extension}";
            var filePath = Path.Combine(folder, fileName);

            await using var stream = new FileStream(filePath, FileMode.Create);
            await uploadImage.CopyToAsync(stream);

            return $"/uploads/categories/{fileName}";
        }
    }
}
