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
    public class OrderDetailsController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public OrderDetailsController(ApplicationDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public IActionResult GetAll()
        {
            var details = _context.OrderDetails
                .Include(od => od.Product)
                .Include(od => od.Order)
                .OrderByDescending(od => od.Id)
                .Select(od => new
                {
                    od.Id,
                    od.OrderId,
                    od.ProductId,
                    ProductName = od.Product != null ? od.Product.Name : "",
                    od.Quantity,
                    od.UnitPrice,
                    Total = od.Quantity * od.UnitPrice
                })
                .ToList();

            return Ok(details);
        }

        [HttpGet("{id}")]
        public IActionResult GetDetail(int id)
        {
            var detail = _context.OrderDetails
                .Include(od => od.Product)
                .Where(od => od.Id == id)
                .Select(od => new
                {
                    od.Id,
                    od.OrderId,
                    od.ProductId,
                    ProductName = od.Product != null ? od.Product.Name : "",
                    od.Quantity,
                    od.UnitPrice,
                    Total = od.Quantity * od.UnitPrice
                })
                .FirstOrDefault();

            if (detail == null)
            {
                return NotFound(new { message = "Không tìm thấy chi tiết đơn hàng" });
            }

            return Ok(detail);
        }

        [HttpGet("order/{orderId}")]
        public IActionResult GetByOrder(int orderId)
        {
            var details = _context.OrderDetails
                .Where(od => od.OrderId == orderId)
                .Include(od => od.Product)
                .Select(od => new
                {
                    od.Id,
                    od.OrderId,
                    od.ProductId,
                    ProductName = od.Product != null ? od.Product.Name : "",
                    od.Quantity,
                    od.UnitPrice,
                    Total = od.Quantity * od.UnitPrice
                })
                .ToList();

            return Ok(details);
        }

        [HttpPost]
        public IActionResult Create(OrderDetail model)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            _context.OrderDetails.Add(model);
            _context.SaveChanges();

            return CreatedAtAction(nameof(GetDetail), new { id = model.Id }, model);
        }

        [HttpPut("{id}")]
        public IActionResult Update(int id, OrderDetail model)
        {
            if (id != model.Id)
            {
                return BadRequest(new { message = "ID không khớp" });
            }

            var detail = _context.OrderDetails.Find(id);

            if (detail == null)
            {
                return NotFound(new { message = "Không tìm thấy chi tiết đơn hàng" });
            }

            detail.OrderId = model.OrderId;
            detail.ProductId = model.ProductId;
            detail.Quantity = model.Quantity;
            detail.UnitPrice = model.UnitPrice;

            _context.SaveChanges();

            return Ok(new
            {
                detail.Id,
                detail.OrderId,
                detail.ProductId,
                detail.Quantity,
                detail.UnitPrice,
                Total = detail.Quantity * detail.UnitPrice
            });
        }

        [HttpDelete("{id}")]
        public IActionResult Delete(int id)
        {
            var detail = _context.OrderDetails.Find(id);

            if (detail == null)
            {
                return NotFound(new { message = "Không tìm thấy chi tiết đơn hàng" });
            }

            _context.OrderDetails.Remove(detail);
            _context.SaveChanges();

            return Ok(new { message = "Xóa chi tiết đơn hàng thành công" });
        }
    }
}