
using CMS.Data;
using CMS.Data.Entities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace CMS.Backend.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class CustomersController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public CustomersController(
            ApplicationDbContext context
        )
        {
            _context = context;
        }

        // =========================
        // ADMIN: DANH SÁCH KHÁCH HÀNG
        // GET: api/Customers
        // =========================
        [Authorize(Roles = "Admin")]
        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var customers = await _context.Customers
                .OrderByDescending(c => c.Id)
                .Select(c => new
                {
                    c.Id,
                    c.FullName,
                    c.Email,
                    c.Phone,
                    c.Address
                })
                .ToListAsync();

            return Ok(customers);
        }

        // =========================
        // ADMIN: CHI TIẾT KHÁCH HÀNG
        // GET: api/Customers/5
        // =========================
        [Authorize(Roles = "Admin")]
        [HttpGet("{id}")]
        public async Task<IActionResult> GetDetail(int id)
        {
            var customer = await _context.Customers
                .Where(c => c.Id == id)
                .Select(c => new
                {
                    c.Id,
                    c.FullName,
                    c.Email,
                    c.Phone,
                    c.Address
                })
                .FirstOrDefaultAsync();

            if (customer == null)
            {
                return NotFound(new
                {
                    message = "Không tìm thấy khách hàng"
                });
            }

            return Ok(customer);
        }

        // =========================
        // KHÁCH HÀNG ĐĂNG KÝ
        // POST: api/Customers/register
        // =========================
        [AllowAnonymous]
        [HttpPost("register")]
        public async Task<IActionResult> Register(
            [FromBody] CustomerRegisterDto model
        )
        {
            if (model == null)
            {
                return BadRequest(new
                {
                    message = "Dữ liệu đăng ký không hợp lệ"
                });
            }

            if (string.IsNullOrWhiteSpace(model.FullName))
            {
                return BadRequest(new
                {
                    message = "Vui lòng nhập họ tên"
                });
            }

            if (string.IsNullOrWhiteSpace(model.Email))
            {
                return BadRequest(new
                {
                    message = "Vui lòng nhập email"
                });
            }

            if (string.IsNullOrWhiteSpace(model.Phone))
            {
                return BadRequest(new
                {
                    message = "Vui lòng nhập số điện thoại"
                });
            }

            if (string.IsNullOrWhiteSpace(model.Password))
            {
                return BadRequest(new
                {
                    message = "Vui lòng nhập mật khẩu"
                });
            }

            string email = model.Email
                .Trim()
                .ToLower();

            bool emailExists = await _context.Customers
                .AnyAsync(c => c.Email == email);

            if (emailExists)
            {
                return BadRequest(new
                {
                    message = "Email này đã được đăng ký"
                });
            }

            var customer = new Customer
            {
                FullName = model.FullName.Trim(),
                Email = email,
                Phone = model.Phone.Trim(),
                Address = model.Address?.Trim(),

                // Mã hóa mật khẩu trước khi lưu
                Password = BCrypt.Net.BCrypt.HashPassword(
                    model.Password.Trim()
                )
            };

            _context.Customers.Add(customer);
            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Đăng ký thành công!",
                customerId = customer.Id,
                fullName = customer.FullName,
                email = customer.Email,
                phone = customer.Phone,
                address = customer.Address
            });
        }

        // =========================
        // KHÁCH HÀNG ĐĂNG NHẬP
        // POST: api/Customers/login
        // =========================
        [AllowAnonymous]
        [HttpPost("login")]
        public async Task<IActionResult> Login(
            [FromBody] CustomerLoginDto request
        )
        {
            if (request == null ||
                string.IsNullOrWhiteSpace(request.Email) ||
                string.IsNullOrWhiteSpace(request.Password))
            {
                return BadRequest(new
                {
                    message =
                        "Vui lòng nhập email và mật khẩu"
                });
            }

            string emailInput = request.Email
                .Trim()
                .ToLower();
            var customer = await _context.Customers
                .FirstOrDefaultAsync(
                    c => c.Email == emailInput
                );

            if (customer == null)
            {
                return BadRequest(new
                {
                    message =
                        "Email hoặc mật khẩu không đúng"
                });
            }

            bool isPasswordValid;

            try
            {
                isPasswordValid =
                    BCrypt.Net.BCrypt.Verify(
                        request.Password,
                        customer.Password
                    );
            }
            catch
            {
                isPasswordValid = false;
            }

            if (!isPasswordValid)
            {
                return BadRequest(new
                {
                    message =
                        "Email hoặc mật khẩu không đúng"
                });
            }

            // Quan trọng: trả fullName về React
            return Ok(new
            {
                message = "Đăng nhập thành công!",
                customerId = customer.Id,
                fullName = customer.FullName,
                email = customer.Email,
                phone = customer.Phone,
                address = customer.Address
            });
        }

        // =========================
        // KHÁCH HÀNG ĐĂNG XUẤT
        // POST: api/Customers/logout
        // =========================
        [AllowAnonymous]
        [HttpPost("logout")]
        public IActionResult Logout()
        {
            return Ok(new
            {
                message = "Đăng xuất thành công!"
            });
        }

        // =========================
        // ADMIN: THÊM KHÁCH HÀNG
        // POST: api/Customers
        // =========================
        [Authorize(Roles = "Admin")]
        [HttpPost]
        public async Task<IActionResult> Create(
            [FromBody] Customer model
        )
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            if (string.IsNullOrWhiteSpace(model.Email))
            {
                return BadRequest(new
                {
                    message = "Vui lòng nhập email."
                });
            }

            if (string.IsNullOrWhiteSpace(model.Password))
            {
                return BadRequest(new
                {
                    message = "Vui lòng nhập mật khẩu."
                });
            }

            model.Email = model.Email
                .Trim()
                .ToLower();

            bool emailExists = await _context.Customers
                .AnyAsync(c => c.Email == model.Email);

            if (emailExists)
            {
                return BadRequest(new
                {
                    message =
                        "Email khách hàng đã tồn tại."
                });
            }
            model.FullName =
                model.FullName?.Trim() ?? string.Empty;

            model.Phone =
                model.Phone?.Trim() ?? string.Empty;

            model.Address =
                model.Address?.Trim() ?? string.Empty;

            model.Password =
                BCrypt.Net.BCrypt.HashPassword(
                    model.Password.Trim()
                );

            _context.Customers.Add(model);
            await _context.SaveChangesAsync();

            return CreatedAtAction(
                nameof(GetDetail),
                new { id = model.Id },
                new
                {
                    model.Id,
                    model.FullName,
                    model.Email,
                    model.Phone,
                    model.Address
                }
            );
        }

        // =========================
        // ADMIN: CẬP NHẬT KHÁCH HÀNG
        // PUT: api/Customers/5
        // =========================
        [Authorize(Roles = "Admin")]
        [HttpPut("{id}")]
        public async Task<IActionResult> Update(
            int id,
            [FromBody] Customer model
        )
        {
            if (id != model.Id)
            {
                return BadRequest(new
                {
                    message = "ID không khớp"
                });
            }

            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            var customer = await _context.Customers
                .FindAsync(id);

            if (customer == null)
            {
                return NotFound(new
                {
                    message =
                        "Không tìm thấy khách hàng"
                });
            }

            string newEmail =
                model.Email?.Trim().ToLower()
                ?? string.Empty;

            if (string.IsNullOrWhiteSpace(newEmail))
            {
                return BadRequest(new
                {
                    message = "Vui lòng nhập email."
                });
            }

            bool emailExists = await _context.Customers
                .AnyAsync(c =>
                    c.Id != id &&
                    c.Email == newEmail
                );

            if (emailExists)
            {
                return BadRequest(new
                {
                    message =
                        "Email khách hàng đã tồn tại."
                });
            }
            customer.FullName =
                model.FullName?.Trim() ?? string.Empty;

            customer.Email = newEmail;

            customer.Phone =
                model.Phone?.Trim() ?? string.Empty;

            customer.Address =
                model.Address?.Trim() ?? string.Empty;

            // Chỉ cập nhật khi Admin nhập mật khẩu mới
            if (!string.IsNullOrWhiteSpace(model.Password))
            {
                customer.Password =
                    BCrypt.Net.BCrypt.HashPassword(
                        model.Password.Trim()
                    );
            }

            await _context.SaveChangesAsync();

            return Ok(new
            {
                customer.Id,
                customer.FullName,
                customer.Email,
                customer.Phone,
                customer.Address
            });
        }

        // =========================
        // ADMIN: XÓA KHÁCH HÀNG
        // DELETE: api/Customers/5
        // =========================
        [Authorize(Roles = "Admin")]
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            var customer = await _context.Customers
                .FindAsync(id);

            if (customer == null)
            {
                return NotFound(new
                {
                    message =
                        "Không tìm thấy khách hàng"
                });
            }

            bool hasOrders = await _context.Orders
                .AnyAsync(o => o.CustomerId == id);

            if (hasOrders)
            {
                return BadRequest(new
                {
                    message =
                        "Không thể xóa khách hàng đã có đơn hàng."
                });
            }

            _context.Customers.Remove(customer);
            await _context.SaveChangesAsync();

            return Ok(new
            {
                message =
                    "Xóa khách hàng thành công"
            });
        }
    }

    public class CustomerRegisterDto
    {
        public string? FullName { get; set; }

        public string? Email { get; set; }

        public string? Phone { get; set; }

        public string? Address { get; set; }

        public string? Password { get; set; }
    }

    public class CustomerLoginDto
    {
        public string? Email { get; set; }

        public string? Password { get; set; }
    }
}

