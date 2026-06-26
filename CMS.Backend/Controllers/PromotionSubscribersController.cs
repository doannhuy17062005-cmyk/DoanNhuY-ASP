
using CMS.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace CMS.Backend.Controllers
{
    [Authorize(Roles = "Admin,Editor")]
    [Route("PromotionSubscribers")]
    public class PromotionSubscribersController : Controller
    {
        private readonly ApplicationDbContext _context;

        public PromotionSubscribersController(
            ApplicationDbContext context
        )
        {
            _context = context;
        }

        // GET: /PromotionSubscribers
        // GET: /PromotionSubscribers/Index
        [HttpGet("")]
        [HttpGet("Index")]
        public async Task<IActionResult> Index()
        {
            var subscribers = await _context.PromotionSubscribers
                .AsNoTracking()
                .OrderByDescending(item => item.Id)
                .ToListAsync();

            return View(
                "~/Views/PromotionSubscribers/Index.cshtml",
                subscribers
            );
        }

        // POST: /PromotionSubscribers/ToggleStatus
        [HttpPost("ToggleStatus")]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> ToggleStatus(int id)
        {
            var subscriber = await _context.PromotionSubscribers
                .FirstOrDefaultAsync(item => item.Id == id);

            if (subscriber == null)
            {
                return NotFound();
            }

            subscriber.IsActive = !subscriber.IsActive;

            await _context.SaveChangesAsync();

            TempData["SuccessMessage"] =
                "Cập nhật trạng thái email thành công.";

            return RedirectToAction(nameof(Index));
        }

        // POST: /PromotionSubscribers/Delete
        [HttpPost("Delete")]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> Delete(int id)
        {
            var subscriber = await _context.PromotionSubscribers
                .FirstOrDefaultAsync(item => item.Id == id);

            if (subscriber == null)
            {
                return NotFound();
            }

            _context.PromotionSubscribers.Remove(subscriber);

            await _context.SaveChangesAsync();

            TempData["SuccessMessage"] =
                "Xóa email nhận khuyến mãi thành công.";

            return RedirectToAction(nameof(Index));
        }
    }
}
