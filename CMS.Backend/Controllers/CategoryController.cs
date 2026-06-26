
using CMS.Data;
using CMS.Data.Entities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Linq;

namespace CMS.Backend.Controllers
{
    // Admin và Editor đều được quản lý danh mục bài viết
    [Authorize(Roles = "Admin,Editor")]
    public class CategoryController : Controller
    {
        private readonly ApplicationDbContext _context;

        public CategoryController(ApplicationDbContext context)
        {
            _context = context;
        }

        // Hiển thị danh sách danh mục bài viết
        [HttpGet]
        public IActionResult Index()
        {
            var categories = _context.Categories
                .OrderByDescending(c => c.Id)
                .ToList();

            return View(categories);
        }

        // Xem chi tiết danh mục bài viết
        [HttpGet]
        public IActionResult Details(int id)
        {
            var category = _context.Categories.Find(id);

            if (category == null)
            {
                return NotFound();
            }

            return View(category);
        }

        // Hiển thị form thêm danh mục
        [HttpGet]
        public IActionResult Create()
        {
            return View();
        }

        // Xử lý thêm danh mục
        [HttpPost]
        [ValidateAntiForgeryToken]
        public IActionResult Create(Category model)
        {
            if (!ModelState.IsValid)
            {
                return View(model);
            }

            bool categoryExists = _context.Categories.Any(c =>
                c.Name != null &&
                model.Name != null &&
                c.Name.ToLower() == model.Name.ToLower()
            );

            if (categoryExists)
            {
                ModelState.AddModelError(
                    "Name",
                    "Tên danh mục bài viết đã tồn tại."
                );

                return View(model);
            }

            _context.Categories.Add(model);
            _context.SaveChanges();

            TempData["SuccessMessage"] =
                "Thêm danh mục bài viết thành công!";

            return RedirectToAction(nameof(Index));
        }

        // Hiển thị form sửa danh mục
        [HttpGet]
        public IActionResult Edit(int id)
        {
            var category = _context.Categories.Find(id);

            if (category == null)
            {
                return NotFound();
            }

            return View(category);
        }

        // Xử lý sửa danh mục
        [HttpPost]
        [ValidateAntiForgeryToken]
        public IActionResult Edit(Category model)
        {
            if (!ModelState.IsValid)
            {
                return View(model);
            }

            var category = _context.Categories.Find(model.Id);

            if (category == null)
            {
                return NotFound();
            }

            bool categoryExists = _context.Categories.Any(c =>
                c.Id != model.Id &&
                c.Name != null &&
                model.Name != null &&
                c.Name.ToLower() == model.Name.ToLower()
            );

            if (categoryExists)
            {
                ModelState.AddModelError(
                    "Name",
                    "Tên danh mục bài viết đã tồn tại."
                );

                return View(model);
            }

            category.Name = model.Name;
            category.Description = model.Description;

            _context.SaveChanges();

            TempData["SuccessMessage"] =
                $"Cập nhật danh mục '{model.Name}' thành công!";

            return RedirectToAction(nameof(Index));
        }

        // Xóa danh mục bài viết
        [HttpGet]
        public IActionResult Delete(int id)
        {
            var category = _context.Categories.Find(id);

            if (category == null)
            {
                return NotFound();
            }

            bool hasPosts = _context.Posts.Any(p => p.CategoryId == id);

            if (hasPosts)
            {
                TempData["ErrorMessage"] =
                    "Không thể xóa danh mục vì đang có bài viết thuộc danh mục này. " +
                    "Hãy xóa hoặc chuyển các bài viết sang danh mục khác trước.";

                return RedirectToAction(nameof(Index));
            }

            _context.Categories.Remove(category);
            _context.SaveChanges();

            TempData["SuccessMessage"] =
                "Xóa danh mục bài viết thành công!";

            return RedirectToAction(nameof(Index));
        }
    }
}

