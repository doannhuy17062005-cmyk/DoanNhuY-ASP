using CMS.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace CMS.Backend.Controllers
{
    [Authorize]
    [Route("OrderDetails")]
    public class OrderDetailsPageController : Controller
    {
        private readonly ApplicationDbContext _context;

        public OrderDetailsPageController(ApplicationDbContext context)
        {
            _context = context;
        }

        [HttpGet("Index")]
        public IActionResult Index()
        {
            var orderDetails = _context.OrderDetails
                .Include(od => od.Order)
                    .ThenInclude(o => o.Customer)
                .Include(od => od.Product)
                .OrderByDescending(od => od.Id)
                .ToList();

            return View("~/Views/OrderDetails/Index.cshtml", orderDetails);
        }
    }
}