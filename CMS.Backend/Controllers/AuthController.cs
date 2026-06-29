using CMS.Data;
using CMS.Data.Entities;
using Microsoft.AspNetCore.Mvc;

namespace CMS.Backend.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class AuthController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public AuthController(ApplicationDbContext context)
        {
            _context = context;
        }

        // POST: /api/Auth/CustomerRegister
        [HttpPost("CustomerRegister")]
        public IActionResult CustomerRegister(CustomerRegisterRequest request)
        {
            if (request == null)
            {
                return BadRequest(new { message = "Dữ liệu không hợp lệ" });
            }

            if (string.IsNullOrWhiteSpace(request.FullName))
            {
                return BadRequest(new { message = "Họ tên không được để trống" });
            }

            if (string.IsNullOrWhiteSpace(request.Email))
            {
                return BadRequest(new { message = "Email không được để trống" });
            }

            if (string.IsNullOrWhiteSpace(request.Password))
            {
                return BadRequest(new { message = "Mật khẩu không được để trống" });
            }

            string email = request.Email.Trim().ToLower();

            bool checkEmail = _context.Customers.Any(c => c.Email == email);

            if (checkEmail)
            {
                return BadRequest(new { message = "Email này đã được đăng ký" });
            }

            var customer = new Customer
            {
                FullName = request.FullName.Trim(),
                Email = email,
                PasswordHash = BCrypt.Net.BCrypt.HashPassword(request.Password),
                Phone = request.Phone?.Trim(),
                Address = request.Address?.Trim()
            };

            _context.Customers.Add(customer);
            _context.SaveChanges();

            return Ok(new
            {
                message = "Đăng ký khách hàng thành công",
                customerId = customer.Id,
                customer.FullName,
                customer.Email,
                customer.Phone,
                customer.Address
            });
        }

        // POST: /api/Auth/CustomerLogin
        [HttpPost("CustomerLogin")]
        public IActionResult CustomerLogin(CustomerLoginRequest request)
        {
            if (request == null)
            {
                return BadRequest(new { message = "Dữ liệu không hợp lệ" });
            }

            if (string.IsNullOrWhiteSpace(request.Email))
            {
                return BadRequest(new { message = "Email không được để trống" });
            }

            if (string.IsNullOrWhiteSpace(request.Password))
            {
                return BadRequest(new { message = "Mật khẩu không được để trống" });
            }

            string email = request.Email.Trim().ToLower();

            var customer = _context.Customers
                .FirstOrDefault(c => c.Email == email);

            if (customer == null)
            {
                return Unauthorized(new
                {
                    message = "Email hoặc mật khẩu không đúng"
                });
            }

            bool passwordCorrect;

            // Tài khoản đã mã hóa BCrypt
            if (customer.PasswordHash.StartsWith("$2"))
            {
                passwordCorrect = BCrypt.Net.BCrypt.Verify(
                    request.Password,
                    customer.PasswordHash
                );
            }
            else
            {
                // Hỗ trợ tài khoản cũ lưu mật khẩu thường
                passwordCorrect = customer.PasswordHash == request.Password;

                // Nếu đăng nhập đúng thì tự chuyển sang BCrypt
                if (passwordCorrect)
                {
                    customer.PasswordHash =
                        BCrypt.Net.BCrypt.HashPassword(request.Password);

                    _context.SaveChanges();
                }
            }

            if (!passwordCorrect)
            {
                return Unauthorized(new
                {
                    message = "Email hoặc mật khẩu không đúng"
                });
            }

            return Ok(new
            {
                message = "Đăng nhập khách hàng thành công",
                customerId = customer.Id,
                customer.FullName,
                customer.Email,
                customer.Phone,
                customer.Address
            });
        }
    }

    public class CustomerRegisterRequest
    {
        public string FullName { get; set; } = string.Empty;

        public string Email { get; set; } = string.Empty;

        public string Password { get; set; } = string.Empty;

        public string? Phone { get; set; }

        public string? Address { get; set; }
    }

    public class CustomerLoginRequest
    {
        public string Email { get; set; } = string.Empty;

        public string Password { get; set; } = string.Empty;
    }
}