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
        public async Task<IActionResult> CreateOrder(
    OrderCheckoutRequest request
)
        {
            if (request == null)
            {
                return BadRequest(new
                {
                    message = "Dữ liệu đặt hàng không hợp lệ"
                });
            }

            if (
                request.Items == null ||
                request.Items.Count == 0
            )
            {
                return BadRequest(new
                {
                    message = "Giỏ hàng đang trống"
                });
            }

            if (string.IsNullOrWhiteSpace(request.FullName))
            {
                return BadRequest(new
                {
                    message = "Vui lòng nhập họ tên khách hàng"
                });
            }

            if (string.IsNullOrWhiteSpace(request.Email))
            {
                return BadRequest(new
                {
                    message = "Vui lòng nhập email khách hàng"
                });
            }

            if (string.IsNullOrWhiteSpace(request.Phone))
            {
                return BadRequest(new
                {
                    message = "Vui lòng nhập số điện thoại"
                });
            }

            if (string.IsNullOrWhiteSpace(request.Address))
            {
                return BadRequest(new
                {
                    message = "Vui lòng nhập địa chỉ nhận hàng"
                });
            }

            using var transaction =
                _context.Database.BeginTransaction();

            try
            {
                Customer? customer = null;

                if (
                    request.CustomerId.HasValue &&
                    request.CustomerId.Value > 0
                )
                {
                    customer = _context.Customers.Find(
                        request.CustomerId.Value
                    );
                }

                var normalizedEmail =
                    request.Email.Trim().ToLower();

                if (customer == null)
                {
                    customer = _context.Customers
                        .FirstOrDefault(
                            c => c.Email.ToLower() ==
                                 normalizedEmail
                        );
                }

                if (customer == null)
                {
                    var rawPassword =
                        string.IsNullOrWhiteSpace(request.Password)
                            ? "123456"
                            : request.Password;

                    customer = new Customer
                    {
                        FullName = request.FullName,
                        Email = request.Email.Trim().ToLower(),
                        Phone = request.Phone,
                        Address = request.Address,

                        PasswordHash =
                        BCrypt.Net.BCrypt.HashPassword(
                            rawPassword
                        )
                    };

                    _context.Customers.Add(customer);
                    _context.SaveChanges();
                }
                else
                {
                    // Cập nhật lại thông tin nhận hàng mới nhất
                    customer.FullName =
                        request.FullName.Trim();

                    customer.Email =
                        normalizedEmail;

                    customer.Phone =
                        request.Phone.Trim();

                    customer.Address =
                        request.Address.Trim();

                    _context.SaveChanges();
                }

                var order = new Order
                {
                    CustomerId = customer.Id,
                    OrderDate = DateTime.Now,
                    Status = 0,

                    Notes =
                        $"Phương thức thanh toán: " +
                        $"{request.PaymentMethod}. " +
                        $"Ghi chú: {request.Note}"
                };

                _context.Orders.Add(order);
                _context.SaveChanges();

                decimal totalAmount = 0;

                var emailItems =
                    new List<string>();

                // Xử lý toàn bộ sản phẩm trong giỏ hàng
                foreach (var item in request.Items)
                {
                    if (item.Quantity <= 0)
                    {
                        return BadRequest(new
                        {
                            message =
                                "Số lượng sản phẩm phải lớn hơn 0"
                        });
                    }

                    var product = _context.Products
                        .FirstOrDefault(
                            p => p.Id == item.ProductId
                        );

                    if (product == null)
                    {
                        return BadRequest(new
                        {
                            message =
                                $"Không tìm thấy sản phẩm " +
                                $"ID = {item.ProductId}"
                        });
                    }

                    if (
                        product.StockQuantity <
                        item.Quantity
                    )
                    {
                        return BadRequest(new
                        {
                            message =
                                $"Sản phẩm {product.Name} " +
                                "không đủ tồn kho"
                        });
                    }

                    var itemTotal =
                        product.Price *
                        item.Quantity;

                    var orderDetail =
                        new OrderDetail
                        {
                            OrderId = order.Id,
                            ProductId = product.Id,
                            Quantity = item.Quantity,
                            UnitPrice = product.Price
                        };

                    // Trừ tồn kho
                    product.StockQuantity -=
                        item.Quantity;

                    // Cộng tổng tiền
                    totalAmount += itemTotal;

                    _context.OrderDetails.Add(
                        orderDetail
                    );

                    emailItems.Add($@"
                <tr>
                    <td style='padding:10px;
                               border:1px solid #dddddd;'>
                        {product.Name}
                    </td>

                    <td style='padding:10px;
                               border:1px solid #dddddd;
                               text-align:center;'>
                        {item.Quantity}
                    </td>

                    <td style='padding:10px;
                               border:1px solid #dddddd;
                               text-align:right;'>
                        {product.Price:N0} đ
                    </td>

                    <td style='padding:10px;
                               border:1px solid #dddddd;
                               text-align:right;'>
                        {itemTotal:N0} đ
                    </td>
                </tr>
            ");
                }

                // Chỉ lưu và commit sau khi xử lý hết giỏ hàng
                _context.SaveChanges();

                transaction.Commit();

                var customerEmail =
                    customer.Email?.Trim();

                var emailSent = false;

                if (
                    !string.IsNullOrWhiteSpace(
                        customerEmail
                    )
                )
                {
                    var emailBody = $@"
                <div style='
                    font-family:Arial,sans-serif;
                    max-width:700px;
                    margin:auto;
                    padding:24px;
                    border:1px solid #dddddd;
                '>
                    <h2 style='color:#087654;'>
                        NhuY SmartHome
                    </h2>

                    <p>
                        Xin chào
                        <strong>
                            {customer.FullName}
                        </strong>,
                    </p>

                    <p>
                        Cảm ơn bạn đã đặt hàng
                        tại NhuY SmartHome.
                    </p>

                    <h3>Thông tin đơn hàng</h3>

                    <p>
                        <strong>Mã đơn hàng:</strong>
                        #{order.Id}
                    </p>

                    <p>
                        <strong>Số điện thoại:</strong>
                        {customer.Phone}
                    </p>

                    <p>
                        <strong>Địa chỉ nhận hàng:</strong>
                        {customer.Address}
                    </p>

                    <p>
                        <strong>
                            Phương thức thanh toán:
                        </strong>
                        {request.PaymentMethod}
                    </p>

                    <table style='
                        width:100%;
                        border-collapse:collapse;
                    '>
                        <thead>
                            <tr style='
                                background:#087654;
                                color:#ffffff;
                            '>
                                <th style='
                                    padding:10px;
                                    border:1px solid #dddddd;
                                '>
                                    Sản phẩm
                                </th>

                                <th style='
                                    padding:10px;
                                    border:1px solid #dddddd;
                                '>
                                    Số lượng
                                </th>

                                <th style='
                                    padding:10px;
                                    border:1px solid #dddddd;
                                '>
                                    Đơn giá
                                </th>

                                <th style='
                                    padding:10px;
                                    border:1px solid #dddddd;
                                '>
                                    Thành tiền
                                </th>
                            </tr>
                        </thead>

                        <tbody>
                            {string.Join(
                                        "",
                                        emailItems
                                    )}
                        </tbody>
                    </table>

                    <h3 style='
                        text-align:right;
                        color:#ff6600;
                    '>
                        Tổng tiền:
                        {totalAmount:N0} đ
                    </h3>

                    <p>
                        Shop sẽ liên hệ với bạn
                        để xác nhận và giao hàng.
                    </p>

                    <hr />

                    <p style='
                        font-size:13px;
                        color:#666666;
                    '>
                        Hotline: 0909.000.000
                        <br />

                        Email:
                        nhuyisupport@gmail.com
                    </p>
                </div>
            ";

                    try
                    {
                        await _emailService
                            .SendEmailAsync(
                                customerEmail,
                                $"Xác nhận đơn hàng " +
                                $"#{order.Id} - " +
                                "NhuY SmartHome",
                                emailBody
                            );

                        emailSent = true;
                    }
                    catch (
                        Exception emailException
                    )
                    {
                        Console.WriteLine(
                            "Gửi email thất bại: " +
                            emailException.Message
                        );
                    }
                }

                // Return phải nằm ngoài foreach và ngoài if email
                return Ok(new
                {
                    message = emailSent
                        ? "Đặt hàng thành công! " +
                          "Thông tin đơn hàng đã được " +
                          "gửi đến email của bạn."
                        : "Đặt hàng thành công nhưng " +
                          "chưa gửi được email xác nhận.",

                    orderId = order.Id,
                    customerId = customer.Id,
                    customerName =
                        customer.FullName,

                    totalAmount,
                    emailSent
                });
            }
            catch (Exception ex)
            {
                try
                {
                    transaction.Rollback();
                }
                catch
                {
                    // Transaction có thể đã kết thúc
                }

                return StatusCode(500, new
                {
                    message =
                        "Lỗi hệ thống khi xử lý đơn hàng",

                    error = ex.Message
                });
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