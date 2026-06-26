
using CMS.Data;
using CMS.Data.Entities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace CMS.Backend.Controllers
{
    [ApiController]
    [Route("api/promotion-subscribers")]
    public class PromotionSubscribersApiController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public PromotionSubscribersApiController(
            ApplicationDbContext context
        )
        {
            _context = context;
        }

        // POST: /api/promotion-subscribers
        [HttpPost]
        [AllowAnonymous]
        public async Task<IActionResult> Create(
            [FromBody] PromotionSubscriberRequest request
        )
        {
            if (request == null ||
                string.IsNullOrWhiteSpace(request.Email))
            {
                return BadRequest(new
                {
                    message = "Vui lòng nhập email."
                });
            }

            var email = request.Email
                .Trim()
                .ToLower();

            var emailExists = await _context
                .PromotionSubscribers
                .AnyAsync(item => item.Email.ToLower() == email);

            if (emailExists)
            {
                return BadRequest(new
                {
                    message = "Email này đã đăng ký nhận khuyến mãi."
                });
            }

            var subscriber = new PromotionSubscriber
            {
                Email = email,
                CreatedAt = DateTime.Now,
                IsActive = true
            };

            _context.PromotionSubscribers.Add(subscriber);
            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = $"Đăng ký thành công! Thông tin khuyến mãi sẽ được gửi đến email: {subscriber.Email}.",
                id = subscriber.Id,
                email = subscriber.Email,
                isActive = subscriber.IsActive
            });
        }
    }

    public class PromotionSubscriberRequest
    {
        public string Email { get; set; } = string.Empty;
    }
}
