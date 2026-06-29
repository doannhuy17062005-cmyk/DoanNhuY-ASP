using CMS.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace CMS.Backend.Controllers
{
    [Authorize(Roles = "Admin,Editor")]
    [Route("Orders")]
    public class OrdersPageController : Controller
    {
        private readonly ApplicationDbContext _context;

        public OrdersPageController(ApplicationDbContext context)
        {
            _context = context;
        }

        // Hiển thị danh sách đơn hàng
        [HttpGet("Index")]
        public IActionResult Index()
        {
            var orders = _context.Orders
                .Include(o => o.Customer)
                .Include(o => o.OrderDetails)
                .OrderByDescending(o => o.Id)
                .ToList();

            return View("~/Views/Orders/Index.cshtml", orders);
        }

        // Xem chi tiết đơn hàng
        [HttpGet("Details/{id}")]
        public IActionResult Details(int id)
        {
            var order = _context.Orders
             .Include(o => o.Customer)
             .Include(o => o.OrderDetails!)
                 .ThenInclude(od => od.Product)
             .FirstOrDefault(o => o.Id == id);
            if (order == null)
            {
                return NotFound();
            }

            return View("~/Views/Orders/Details.cshtml", order);
        }

        // Duyệt đơn: Chờ duyệt -> Đang giao
        [HttpGet("Approve/{id}")]
        public IActionResult Approve(int id)
        {
            var order = _context.Orders.Find(id);

            if (order == null)
            {
                return NotFound();
            }

            order.Status = 1;
            order.Notes = "Đơn hàng đã được duyệt và đang giao";

            _context.SaveChanges();

            return RedirectToAction("Index");
        }

        // Hoàn thành đơn: Đang giao -> Hoàn thành
        [HttpGet("Complete/{id}")]
        public IActionResult Complete(int id)
        {
            var order = _context.Orders.Find(id);

            if (order == null)
            {
                return NotFound();
            }

            order.Status = 2;
            order.Notes = "Đơn hàng đã hoàn thành";

            _context.SaveChanges();

            return RedirectToAction("Index");
        }

        // Xóa đơn hàng
        [HttpGet("Delete/{id}")]
        public IActionResult Delete(int id)
        {
            var order = _context.Orders
                .Include(o => o.OrderDetails)
                .FirstOrDefault(o => o.Id == id);

            if (order == null)
            {
                return NotFound();
            }

            if (order.OrderDetails != null && order.OrderDetails.Any())
            {
                _context.OrderDetails.RemoveRange(order.OrderDetails);
            }

            _context.Orders.Remove(order);
            _context.SaveChanges();

            return RedirectToAction("Index");
        }
    }
}