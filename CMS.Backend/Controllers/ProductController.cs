
using CMS.Data;
using CMS.Data.Entities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Rendering;
using Microsoft.EntityFrameworkCore;
using System;
using System.IO;
using System.Linq;
using System.Threading.Tasks;

namespace CMS.Backend.Controllers
{
    [Authorize(Roles = "Admin,Editor")]
    public class ProductController : Controller
    {
        private readonly ApplicationDbContext _context;

        public ProductController(ApplicationDbContext context)
        {
            _context = context;
        }

        // =========================
        // DANH SÁCH SẢN PHẨM
        // =========================
        public async Task<IActionResult> Index(int page = 1)
        {
            int pageSize = 8;

            if (page < 1)
            {
                page = 1;
            }

            int totalProducts = await _context.Products.CountAsync();

            int totalPages = (int)Math.Ceiling(
                totalProducts / (double)pageSize
            );

            if (totalPages == 0)
            {
                totalPages = 1;
            }

            if (page > totalPages)
            {
                page = totalPages;
            }

            var products = await _context.Products
                .Include(p => p.CategoryProduct)
                .OrderByDescending(p => p.Id)
                .Skip((page - 1) * pageSize)
                .Take(pageSize)
                .ToListAsync();

            ViewBag.CurrentPage = page;
            ViewBag.TotalPages = totalPages;
            ViewBag.TotalProducts = totalProducts;

            return View(products);
        }

        // =========================
        // CHI TIẾT SẢN PHẨM
        // =========================
        public async Task<IActionResult> Details(int id)
        {
            var product = await _context.Products
                .Include(p => p.CategoryProduct)
                .FirstOrDefaultAsync(p => p.Id == id);

            if (product == null)
            {
                return NotFound();
            }

            return View(product);
        }

        // =========================
        // THÊM SẢN PHẨM - GET
        // =========================
        [HttpGet]
        public IActionResult Create()
        {
            LoadCategoryList();

            return View(new Product());
        }

        // =========================
        // THÊM SẢN PHẨM - POST
        // =========================
        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> Create(
            Product product,
            IFormFile? uploadImage
        )
        {
            ValidateSaleInformation(product);

            if (!ModelState.IsValid)
            {
                LoadCategoryList(product.CategoryProductId);
                return View(product);
            }

            if (uploadImage != null && uploadImage.Length > 0)
            {
                product.ImageUrl = await SaveImageAsync(uploadImage);
            }

            product.Id = 0;

            _context.Products.Add(product);
            await _context.SaveChangesAsync();

            TempData["SuccessMessage"] =
                "Thêm sản phẩm thành công.";

            return RedirectToAction(nameof(Index));
        }

        // =========================
        // SỬA SẢN PHẨM - GET
        // =========================
        [HttpGet]
        public async Task<IActionResult> Edit(int id)
        {
            var product = await _context.Products
                .FirstOrDefaultAsync(p => p.Id == id);

            if (product == null)
            {
                return NotFound();
            }

            LoadCategoryList(product.CategoryProductId);

            return View(product);
        }

        // =========================
        // SỬA SẢN PHẨM - POST
        // =========================
        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> Edit(
            int id,
            Product model,
            IFormFile? uploadImage
        )
        {
            if (id != model.Id)
            {
                return NotFound();
            }

            var oldProduct = await _context.Products
                .AsNoTracking()
                .FirstOrDefaultAsync(p => p.Id == id);

            if (oldProduct == null)
            {
                return NotFound();
            }

            ValidateSaleInformation(model);

            if (!ModelState.IsValid)
            {
                model.ImageUrl = oldProduct.ImageUrl;

                LoadCategoryList(model.CategoryProductId);

                return View(model);
            }

            if (uploadImage != null && uploadImage.Length > 0)
            {
                model.ImageUrl = await SaveImageAsync(uploadImage);

                DeleteOldImage(oldProduct.ImageUrl);
            }
            else
            {
                model.ImageUrl = oldProduct.ImageUrl;
            }

            try
            {
                _context.Products.Update(model);
                await _context.SaveChangesAsync();

                TempData["SuccessMessage"] =
                    "Cập nhật sản phẩm thành công.";
            }
            catch (DbUpdateConcurrencyException)
            {
                var productExists = await _context.Products
                    .AnyAsync(p => p.Id == model.Id);

                if (!productExists)
                {
                    return NotFound();
                }

                throw;
            }

            return RedirectToAction(nameof(Index));
        }

        // =========================
        // XÓA SẢN PHẨM
        // =========================
        [HttpGet]
        public async Task<IActionResult> Delete(int id)
        {
            var product = await _context.Products
                .FirstOrDefaultAsync(p => p.Id == id);

            if (product == null)
            {
                TempData["ErrorMessage"] =
                    "Không tìm thấy sản phẩm cần xóa.";

                return RedirectToAction(nameof(Index));
            }

            DeleteOldImage(product.ImageUrl);

            _context.Products.Remove(product);
            await _context.SaveChangesAsync();

            TempData["SuccessMessage"] =
                "Xóa sản phẩm thành công.";

            return RedirectToAction(nameof(Index));
        }

        // =========================
        // KIỂM TRA GIÁ SALE
        // =========================
        private void ValidateSaleInformation(Product product)
        {
            if (!product.IsSale)
            {
                product.SalePrice = null;
                return;
            }

            if (!product.SalePrice.HasValue ||
                product.SalePrice.Value <= 0)
            {
                ModelState.AddModelError(
                    nameof(product.SalePrice),
                    "Sản phẩm sale phải có giá sale."
                );

                return;
            }

            if (product.SalePrice.Value >= product.Price)
            {
                ModelState.AddModelError(
                    nameof(product.SalePrice),
                    "Giá sale phải nhỏ hơn giá gốc."
                );
            }
        }

        // =========================
        // NẠP DROPDOWN DANH MỤC
        // =========================
        private void LoadCategoryList(
            int? selectedCategoryId = null
        )
        {
            ViewBag.CategoryProductList = new SelectList(
                _context.CategoriesProducts
                    .OrderBy(c => c.Name)
                    .ToList(),
                "Id",
                "Name",
                selectedCategoryId
            );
        }

        // =========================
        // LƯU FILE ẢNH
        // =========================
        private async Task<string> SaveImageAsync(
            IFormFile uploadImage
        )
        {
            var extension = Path
                .GetExtension(uploadImage.FileName)
                .ToLowerInvariant();

            var allowedExtensions = new[]
            {
                ".jpg",
                ".jpeg",
                ".png",
                ".webp"
            };

            if (!allowedExtensions.Contains(extension))
            {
                throw new InvalidOperationException(
                    "Chỉ chấp nhận ảnh JPG, JPEG, PNG hoặc WEBP."
                );
            }

            var uploadFolder = Path.Combine(
                Directory.GetCurrentDirectory(),
                "wwwroot",
                "uploads"
            );

            if (!Directory.Exists(uploadFolder))
            {
                Directory.CreateDirectory(uploadFolder);
            }

            var fileName =
                $"{Guid.NewGuid():N}{extension}";

            var filePath = Path.Combine(
                uploadFolder,
                fileName
            );

            await using var stream = new FileStream(
                filePath,
                FileMode.Create
            );

            await uploadImage.CopyToAsync(stream);

            return $"/uploads/{fileName}";
        }

        // =========================
        // XÓA ẢNH CŨ
        // =========================
        private void DeleteOldImage(string? imageUrl)
        {
            if (string.IsNullOrWhiteSpace(imageUrl))
            {
                return;
            }

            if (!imageUrl.StartsWith("/uploads/"))
            {
                return;
            }

            var relativePath = imageUrl
                .TrimStart('/')
                .Replace('/', Path.DirectorySeparatorChar);

            var fullPath = Path.Combine(
                Directory.GetCurrentDirectory(),
                "wwwroot",
                relativePath
            );

            if (System.IO.File.Exists(fullPath))
            {
                System.IO.File.Delete(fullPath);
            }
        }
    }
}
