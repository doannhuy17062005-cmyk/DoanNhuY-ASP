using CMS.Data;
using CMS.Data.Entities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace CMS.Backend.Controllers
{
    [Authorize(Roles = "Admin")]
    [Route("api/[controller]")]
    [ApiController]
    public class OrdersController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public OrdersController(ApplicationDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public IActionResult GetAll()
        {
            var orders = _context.Orders
                .Include(o => o.Customer)
                .OrderByDescending(o => o.Id)
                .Select(o => new
                {
                    o.Id,
                    o.OrderDate,
                    o.CustomerId,
                    CustomerName = o.Customer != null ? o.Customer.FullName : "",
                    o.Status,
                    o.Notes
                })
                .ToList();

            return Ok(orders);
        }

        [HttpGet("{id}")]
        public IActionResult GetDetail(int id)
        {
            var order = _context.Orders
                .Include(o => o.Customer)
                .Where(o => o.Id == id)
                .Select(o => new
                {
                    o.Id,
                    o.OrderDate,
                    o.CustomerId,
                    CustomerName = o.Customer != null ? o.Customer.FullName : "",
                    o.Status,
                    o.Notes
                })
                .FirstOrDefault();

            if (order == null)
            {
                return NotFound(new { message = "Không tìm thấy đơn hàng" });
            }

            return Ok(order);
        }

        [HttpPost]
        public IActionResult Create(Order model)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            model.OrderDate = DateTime.Now;

            _context.Orders.Add(model);
            _context.SaveChanges();

            return CreatedAtAction(nameof(GetDetail), new { id = model.Id }, model);
        }

        [HttpPut("{id}")]
        public IActionResult Update(int id, Order model)
        {
            if (id != model.Id)
            {
                return BadRequest(new { message = "ID không khớp" });
            }

            var order = _context.Orders.Find(id);

            if (order == null)
            {
                return NotFound(new { message = "Không tìm thấy đơn hàng" });
            }

            order.CustomerId = model.CustomerId;
            order.Status = model.Status;
            order.Notes = model.Notes;

            _context.SaveChanges();

            return Ok(new
            {
                order.Id,
                order.OrderDate,
                order.CustomerId,
                order.Status,
                order.Notes
            });
        }

        [HttpDelete("{id}")]
        public IActionResult Delete(int id)
        {
            var order = _context.Orders
                .Include(o => o.OrderDetails)
                .FirstOrDefault(o => o.Id == id);

            if (order == null)
            {
                return NotFound(new { message = "Không tìm thấy đơn hàng" });
            }

            if (order.OrderDetails != null && order.OrderDetails.Any())
            {
                _context.OrderDetails.RemoveRange(order.OrderDetails);
            }

            _context.Orders.Remove(order);
            _context.SaveChanges();

            return Ok(new { message = "Xóa đơn hàng thành công" });
        }
    }
}