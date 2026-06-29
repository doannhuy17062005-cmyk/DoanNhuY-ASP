
using CMS.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace CMS.Backend.Controllers
{
    [Authorize(Roles = "Admin,Editor")]
    [Route("OrderDetails")]
    public class OrderDetailsPageController : Controller
    {
        private readonly ApplicationDbContext _context;

        public OrderDetailsPageController(
            ApplicationDbContext context
        )
        {
            _context = context;
        }

        [HttpGet("")]
        [HttpGet("Index")]
        public async Task<IActionResult> Index()
        {
            var orderDetails = await _context.OrderDetails
                .AsNoTracking()
                .Include(orderDetail => orderDetail.Order)
                    .ThenInclude(order => order!.Customer)
                .Include(orderDetail => orderDetail.Product)
                .OrderByDescending(orderDetail => orderDetail.Id)
                .ToListAsync();

            return View(
                "~/Views/OrderDetails/Index.cshtml",
                orderDetails
            );
        }
    }
}
