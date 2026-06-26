using CMS.Data;
using CMS.Data.Entities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace CMS.Backend.Controllers
{
    [Authorize(Roles = "Admin,Editor")]
    public class PriceRangeManagementController(
        ApplicationDbContext context
    ) : Controller
    {
        private readonly ApplicationDbContext _context = context;

        [HttpGet]
        public async Task<IActionResult> Index()
        {
            var priceRanges = await _context.PriceRanges
                .AsNoTracking()
                .OrderBy(x => x.DisplayOrder)
                .ThenBy(x => x.MinPrice)
                .ToListAsync();

            return View(priceRanges);
        }

        [HttpGet]
        public IActionResult Create()
        {
            return View(new PriceRange
            {
                IsActive = true
            });
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> Create(
            PriceRange model
        )
        {
            ValidatePriceRange(model);

            if (!ModelState.IsValid)
            {
                return View(model);
            }

            model.Name = model.Name.Trim();

            _context.PriceRanges.Add(model);
            await _context.SaveChangesAsync();

            TempData["SuccessMessage"] =
                "Thêm khoảng giá thành công.";

            return RedirectToAction(nameof(Index));
        }

        [HttpGet]
        public async Task<IActionResult> Edit(int id)
        {
            var priceRange = await _context.PriceRanges
                .FindAsync(id);

            if (priceRange == null)
            {
                return NotFound();
            }

            return View(priceRange);
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> Edit(
            int id,
            PriceRange model
        )
        {
            if (id != model.Id)
            {
                return BadRequest();
            }

            ValidatePriceRange(model);

            if (!ModelState.IsValid)
            {
                return View(model);
            }

            var priceRange = await _context.PriceRanges
                .FindAsync(id);

            if (priceRange == null)
            {
                return NotFound();
            }

            priceRange.Name = model.Name.Trim();
            priceRange.MinPrice = model.MinPrice;
            priceRange.MaxPrice = model.MaxPrice;
            priceRange.DisplayOrder = model.DisplayOrder;
            priceRange.IsActive = model.IsActive;

            await _context.SaveChangesAsync();

            TempData["SuccessMessage"] =
                "Cập nhật khoảng giá thành công.";

            return RedirectToAction(nameof(Index));
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> Delete(int id)
        {
            var priceRange = await _context.PriceRanges
                .FindAsync(id);

            if (priceRange == null)
            {
                return NotFound();
            }

            _context.PriceRanges.Remove(priceRange);
            await _context.SaveChangesAsync();

            TempData["SuccessMessage"] =
                "Xóa khoảng giá thành công.";

            return RedirectToAction(nameof(Index));
        }

        private void ValidatePriceRange(
            PriceRange model
        )
        {
            if (
                model.MaxPrice.HasValue &&
                model.MaxPrice.Value <= model.MinPrice
            )
            {
                ModelState.AddModelError(
                    nameof(model.MaxPrice),
                    "Giá đến phải lớn hơn giá từ."
                );
            }
        }
    }
}