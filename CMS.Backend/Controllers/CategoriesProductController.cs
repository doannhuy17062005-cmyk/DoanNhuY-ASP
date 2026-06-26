
using CMS.Data;
using CMS.Data.Entities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace CMS.Backend.Controllers
{
    [Authorize(Roles = "Admin,Editor")]
    public class CategoriesProductController(
        ApplicationDbContext context
    ) : Controller
    {
        private readonly ApplicationDbContext _context = context;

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
        public IActionResult Create(CategoryProduct model)
        {
            if (!ModelState.IsValid)
            {
                return View(model);
            }

            string categoryName = model.Name.Trim();

            bool categoryExists = _context.CategoriesProducts
                .Any(c =>
                    EF.Functions.Collate(
                        c.Name,
                        "SQL_Latin1_General_CP1_CI_AS"
                    ) == categoryName
                );

            if (categoryExists)
            {
                ModelState.AddModelError(
                    nameof(model.Name),
                    "Tên danh mục sản phẩm đã tồn tại."
                );

                return View(model);
            }

            model.Name = categoryName;

            if (model.Description != null)
            {
                model.Description =
                    model.Description.Trim();
            }

            _context.CategoriesProducts.Add(model);
            _context.SaveChanges();

            TempData["SuccessMessage"] =
                "Thêm danh mục sản phẩm thành công.";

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
        public IActionResult Edit(CategoryProduct model)
        {
            if (!ModelState.IsValid)
            {
                return View(model);
            }

            var category =
                _context.CategoriesProducts.Find(model.Id);

            if (category == null)
            {
                return NotFound();
            }

            string categoryName = model.Name.Trim();

            bool categoryExists = _context.CategoriesProducts
                .Any(c =>
                    c.Id != model.Id &&
                    EF.Functions.Collate(
                        c.Name,
                        "SQL_Latin1_General_CP1_CI_AS"
                    ) == categoryName
                );

            if (categoryExists)
            {
                ModelState.AddModelError(
                    nameof(model.Name),
                    "Tên danh mục sản phẩm đã tồn tại."
                );

                return View(model);
            }

            category.Name = categoryName;
            category.Description =
                model.Description?.Trim();

            _context.SaveChanges();

            TempData["SuccessMessage"] =
                "Cập nhật danh mục sản phẩm thành công.";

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
    }
}
