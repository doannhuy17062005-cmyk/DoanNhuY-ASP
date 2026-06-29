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

        public CustomersController(ApplicationDbContext context)
        {
            _context = context;
        }

        // =========================
        // ADMIN: DANH SÁCH KHÁCH HÀNG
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
                return NotFound(new { message = "Không tìm thấy khách hàng" });
            }

            return Ok(customer);
        }

        // =========================
        // KHÁCH HÀNG ĐĂNG KÝ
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

            if (string.IsNullOrWhiteSpace(model.Password))
            {
                return BadRequest(new
                {
                    message = "Vui lòng nhập mật khẩu"
                });
            }

            string email = model.Email.Trim().ToLower();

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
                Phone = model.Phone?.Trim(),
                Address = model.Address?.Trim(),

                PasswordHash =
                    BCrypt.Net.BCrypt.HashPassword(
                        model.Password
                    )
            };

            _context.Customers.Add(customer);
            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Đăng ký thành công!",
                customerId = customer.Id
            });
        }

        // =========================
        // KHÁCH HÀNG ĐĂNG NHẬP
        // =========================
        [AllowAnonymous]
        [HttpPost("login")]
        public async Task<IActionResult> Login(
      [FromBody] CustomerLoginDto model
  )
        {
            if (
                model == null ||
                string.IsNullOrWhiteSpace(model.Email) ||
                string.IsNullOrWhiteSpace(model.Password)
            )
            {
                return BadRequest(new
                {
                    message = "Vui lòng nhập email và mật khẩu"
                });
            }

            string email =
                model.Email.Trim().ToLower();

            var customer =
                await _context.Customers
                    .FirstOrDefaultAsync(c =>
                        c.Email == email
                    );

            if (customer == null)
            {
                return Unauthorized(new
                {
                    message = "Email hoặc mật khẩu không đúng"
                });
            }

            bool passwordValid = false;

            try
            {
                passwordValid =
                    BCrypt.Net.BCrypt.Verify(
                        model.Password,
                        customer.PasswordHash
                    );
            }
            catch
            {
                passwordValid = false;
            }

            if (!passwordValid)
            {
                return Unauthorized(new
                {
                    message = "Email hoặc mật khẩu không đúng"
                });
            }

            return Ok(new
            {
                message = "Đăng nhập thành công",

                customer = new
                {
                    id = customer.Id,
                    fullName = customer.FullName,
                    email = customer.Email,
                    phone = customer.Phone,
                    address = customer.Address
                }
            });
        }

        // =========================
        // ADMIN: THÊM KHÁCH HÀNG
        // =========================
        [Authorize(Roles = "Admin")]
        [HttpPost]
        public async Task<IActionResult> Create([FromBody] Customer model)
        {
            if (string.IsNullOrWhiteSpace(model.PasswordHash)) return BadRequest(new { message = "Mật khẩu không được để trống" });

            model.Email = model.Email.Trim().ToLower();
            model.PasswordHash =
                 BCrypt.Net.BCrypt.HashPassword(
                     model.PasswordHash
                 );

            _context.Customers.Add(model);
            await _context.SaveChangesAsync();
            return Ok(model);
        }

        // =========================
        // ADMIN: CẬP NHẬT KHÁCH HÀNG
        // =========================
        [Authorize(Roles = "Admin")]
        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, [FromBody] Customer model)
        {
            var customer = await _context.Customers.FindAsync(id);
            if (customer == null) return NotFound();

            customer.FullName = model.FullName?.Trim() ?? customer.FullName;
            customer.Email = model.Email?.Trim().ToLower() ?? customer.Email;

            if (!string.IsNullOrWhiteSpace(model.PasswordHash))
            {
                customer.PasswordHash =
                    BCrypt.Net.BCrypt.HashPassword(
                        model.PasswordHash
                    );
            }

            await _context.SaveChangesAsync();
            return Ok(customer);
        }
        // =========================
        // ADMIN: XÓA KHÁCH HÀNG
        // =========================
        [Authorize(Roles = "Admin")]
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            var customer =
                await _context.Customers.FindAsync(id);

            if (customer == null)
            {
                return NotFound(new
                {
                    message = "Không tìm thấy khách hàng"
                });
            }

            _context.Customers.Remove(customer);
            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Xóa khách hàng thành công"
            });
        }

        public class CustomerRegisterDto
        {
            public string FullName { get; set; } = string.Empty;

            public string Email { get; set; } = string.Empty;

            public string Password { get; set; } = string.Empty;

            public string? Phone { get; set; }

            public string? Address { get; set; }
        }

        public class CustomerLoginDto
        {
            public string Email { get; set; } = string.Empty;

            public string Password { get; set; } = string.Empty;
        }
    }
}