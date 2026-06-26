using CMS.Backend.Services;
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
        private readonly IEmailService _emailService;
        public OrdersController(
            ApplicationDbContext context,
            IEmailService emailService
        )
        {
            _context = context;
            _emailService = emailService;
        }
        // GET: /api/Orders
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
                    StatusText =
                        o.Status == 0 ? "Chờ duyệt" :
                        o.Status == 1 ? "Đang giao" :
                        o.Status == 2 ? "Hoàn thành" : "Không xác định",
                    o.Notes,
                    TotalAmount = _context.OrderDetails
                        .Where(od => od.OrderId == o.Id)
                        .Sum(od => od.Quantity * od.UnitPrice)
                })
                .ToList();

            return Ok(orders);
        }

        // GET: /api/Orders/1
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
                    StatusText =
                        o.Status == 0 ? "Chờ duyệt" :
                        o.Status == 1 ? "Đang giao" :
                        o.Status == 2 ? "Hoàn thành" : "Không xác định",
                    o.Notes,
                    TotalAmount = _context.OrderDetails
                        .Where(od => od.OrderId == o.Id)
                        .Sum(od => od.Quantity * od.UnitPrice)
                })
                .FirstOrDefault();

            if (order == null)
            {
                return NotFound(new { message = "Không tìm thấy đơn hàng" });
            }

            return Ok(order);
        }

        // POST: /api/Orders
        // React gửi giỏ hàng lên API này để tạo Order + OrderDetail + trừ tồn kho
        [AllowAnonymous]
        [HttpPost]
        public IActionResult CreateOrder(OrderCheckoutRequest request)
        {
            if (request == null)
            {
                return BadRequest(new { message = "Dữ liệu đặt hàng không hợp lệ" });
            }

            if (request.Items == null || !request.Items.Any())
            {
                return BadRequest(new { message = "Giỏ hàng đang trống" });
            }

            // Sử dụng Transaction để bọc toàn bộ quá trình xử lý, đảm bảo an toàn tuyệt đối cho kho hàng
            using var transaction = _context.Database.BeginTransaction();

            try
            {
                Customer? customer = null;

                if (request.CustomerId.HasValue && request.CustomerId.Value > 0)
                {
                    customer = _context.Customers.Find(request.CustomerId.Value);
                }

                if (customer == null)
                {
                    if (string.IsNullOrWhiteSpace(request.FullName))
                    {
                        return BadRequest(new { message = "Vui lòng nhập họ tên khách hàng" });
                    }

                    if (string.IsNullOrWhiteSpace(request.Email))
                    {
                        return BadRequest(new { message = "Vui lòng nhập email khách hàng" });
                    }

                    customer = _context.Customers.FirstOrDefault(c => c.Email == request.Email);

                    if (customer == null)
                    {
                        customer = new Customer
                        {
                            FullName = request.FullName,
                            Email = request.Email,
                            Phone = request.Phone,
                            Address = request.Address,
                            Password = string.IsNullOrWhiteSpace(request.Password) ? "123456" : request.Password
                        };

                        _context.Customers.Add(customer);
                        _context.SaveChanges(); // Lưu customer để lấy ra CustomerId mới
                    }
                }

                // Tạo đối tượng Order nhưng CHƯA SaveChanges vội
                var order = new Order
                {
                    CustomerId = customer.Id,
                    OrderDate = DateTime.Now,
                    Status = 0, // 0 = Chờ duyệt
                    Notes = $"Phương thức thanh toán: {request.PaymentMethod}. Ghi chú: {request.Note}"
                };

                _context.Orders.Add(order);
                _context.SaveChanges(); // Lưu để sinh ra order.Id hợp lệ cho các OrderDetail phía dưới

                decimal totalAmount = 0;

                // Duyệt qua giỏ hàng để kiểm tra kho và thực hiện trừ số lượng
                foreach (var item in request.Items)
                {
                    if (item.Quantity <= 0)
                    {
                        return BadRequest(new { message = "Số lượng sản phẩm phải lớn hơn 0" });
                    }

                    var product = _context.Products.FirstOrDefault(p => p.Id == item.ProductId);

                    if (product == null)
                    {
                        return BadRequest(new { message = $"Không tìm thấy sản phẩm ID = {item.ProductId}" });
                    }

                    if (product.StockQuantity < item.Quantity)
                    {
                        return BadRequest(new { message = $"Sản phẩm {product.Name} không đủ tồn kho" });
                    }

                    // Tạo chi tiết đơn hàng
                    var orderDetail = new OrderDetail
                    {
                        OrderId = order.Id,
                        ProductId = product.Id,
                        Quantity = item.Quantity,
                        UnitPrice = product.Price
                    };

                    // Thực hiện trừ kho trực tiếp trên thực thể sản phẩm
                    product.StockQuantity -= item.Quantity;
                    totalAmount += product.Price * item.Quantity;

                    _context.OrderDetails.Add(orderDetail);
                }

                // Đẩy toàn bộ thay đổi (Tạo các OrderDetail + Trừ StockQuantity của các Product) xuống SQL Server cùng một lúc
                _context.SaveChanges();

                // Xác nhận Transaction thành công, cam kết thay đổi vào Database hoàn tất
                transaction.Commit();

                return Ok(new
                {
                    message = "Đặt hàng thành công",
                    orderId = order.Id,
                    customerId = customer.Id,
                    customerName = customer.FullName,
                    totalAmount = totalAmount
                });
            }
            catch (Exception ex)
            {
                // Nếu có lỗi bất ngờ, hủy bỏ toàn bộ tiến trình (kho hàng được hoàn trả lại như cũ)
                transaction.Rollback();
                return StatusCode(500, new { message = "Lỗi hệ thống khi xử lý đơn hàng", error = ex.Message });
            }
        }
        // GET: /api/Orders/customer/1
        [AllowAnonymous]
        [HttpGet("customer/{customerId}")]
        public IActionResult GetByCustomer(int customerId)
        {
            var customer = _context.Customers.Find(customerId);

            if (customer == null)
            {
                return NotFound(new { message = "Không tìm thấy khách hàng" });
            }

            var orders = _context.Orders
                .Where(o => o.CustomerId == customerId)
                .OrderByDescending(o => o.Id)
                .Select(o => new
                {
                    o.Id,
                    o.OrderDate,
                    o.CustomerId,
                    CustomerName = customer.FullName,
                    o.Status,
                    StatusText =
                        o.Status == 0 ? "Chờ duyệt" :
                        o.Status == 1 ? "Đang giao" :
                        o.Status == 2 ? "Hoàn thành" : "Không xác định",
                    o.Notes,
                    TotalAmount = _context.OrderDetails
                        .Where(od => od.OrderId == o.Id)
                        .Sum(od => od.Quantity * od.UnitPrice)
                })
                .ToList();

            return Ok(orders);
        }

        // PUT: /api/Orders/1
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
                message = "Cập nhật đơn hàng thành công",
                order.Id,
                order.OrderDate,
                order.CustomerId,
                order.Status,
                order.Notes
            });
        }

        // PUT: /api/Orders/approve/1
        // Duyệt đơn: Chờ duyệt -> Đang giao
        [HttpPut("approve/{id}")]
        public IActionResult Approve(int id)
        {
            var order = _context.Orders.Find(id);

            if (order == null)
            {
                return NotFound(new { message = "Không tìm thấy đơn hàng" });
            }

            order.Status = 1; // Đang giao
            order.Notes = "Đơn hàng đã được duyệt và đang giao";

            _context.SaveChanges();

            return Ok(new
            {
                message = "Duyệt đơn hàng thành công",
                order.Id,
                order.Status,
                order.Notes
            });
        }

        // PUT: /api/Orders/complete/1
        // Hoàn thành đơn: Đang giao -> Hoàn thành
        [HttpPut("complete/{id}")]
        public IActionResult Complete(int id)
        {
            var order = _context.Orders.Find(id);

            if (order == null)
            {
                return NotFound(new { message = "Không tìm thấy đơn hàng" });
            }

            order.Status = 2; // Hoàn thành
            order.Notes = "Đơn hàng đã hoàn thành";

            _context.SaveChanges();

            return Ok(new
            {
                message = "Cập nhật hoàn thành đơn hàng thành công",
                order.Id,
                order.Status,
                order.Notes
            });
        }

        // DELETE: /api/Orders/1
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

    public class OrderCheckoutRequest
    {
        public int? CustomerId { get; set; }

        public string? FullName { get; set; }
        public string? Email { get; set; }
        public string? Phone { get; set; }
        public string? Address { get; set; }
        public string? Password { get; set; }

        public string? PaymentMethod { get; set; }
        public string? Note { get; set; }

        public List<OrderCheckoutItemRequest> Items { get; set; } = new List<OrderCheckoutItemRequest>();
    }

    public class OrderCheckoutItemRequest
    {
        public int ProductId { get; set; }
        public int Quantity { get; set; }
    }
}