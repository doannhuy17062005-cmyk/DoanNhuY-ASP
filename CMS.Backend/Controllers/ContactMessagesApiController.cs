
using CMS.Data;
using CMS.Data.Entities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace CMS.Backend.Controllers
{
    [ApiController]
    [Route("api/contact-messages")]
    public class ContactMessagesApiController(
        ApplicationDbContext context
    ) : ControllerBase
    {
        private readonly ApplicationDbContext _context = context;

        [HttpPost]
        [AllowAnonymous]
        public async Task<IActionResult> Create(
            [FromBody] ContactMessage model
        )
        {
            if (model == null)
            {
                return BadRequest(new
                {
                    message = "Dữ liệu liên hệ không hợp lệ."
                });
            }

            if (string.IsNullOrWhiteSpace(model.FullName))
            {
                return BadRequest(new
                {
                    message = "Vui lòng nhập họ tên."
                });
            }

            if (string.IsNullOrWhiteSpace(model.Email))
            {
                return BadRequest(new
                {
                    message = "Vui lòng nhập email."
                });
            }

            if (string.IsNullOrWhiteSpace(model.Content))
            {
                return BadRequest(new
                {
                    message = "Vui lòng nhập nội dung."
                });
            }

            model.Id = 0;
            model.FullName = model.FullName.Trim();
            model.Email = model.Email.Trim().ToLowerInvariant();
            model.Phone = model.Phone?.Trim();
            model.Content = model.Content.Trim();
            model.CreatedAt = DateTime.Now;
            model.Status = 0;

            _context.ContactMessages.Add(model);

            await _context.SaveChangesAsync();

            return Ok(new
            {
                message =
                    $"Gửi liên hệ thành công! Chúng tôi đã tiếp nhận yêu cầu và sẽ phản hồi qua email {model.Email}.",

                id = model.Id
            });
        }
    }
}
