
using CMS.Backend.Services;
using CMS.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Net;

namespace CMS.Backend.Controllers
{
    [Authorize(Roles = "Admin,Editor")]
    [Route("ContactMessages")]
    public class ContactMessagesController : Controller
    {
        private readonly ApplicationDbContext _context;
        private readonly IEmailService _emailService;

        public ContactMessagesController(
            ApplicationDbContext context,
            IEmailService emailService
        )
        {
            _context = context;
            _emailService = emailService;
        }

        // GET: /ContactMessages
        // GET: /ContactMessages/Index
        [HttpGet("")]
        [HttpGet("Index")]
        public async Task<IActionResult> Index()
        {
            var contacts = await _context.ContactMessages
                .AsNoTracking()
                .OrderByDescending(item => item.Id)
                .ToListAsync();

            return View(
                "~/Views/ContactMessages/Index.cshtml",
                contacts
            );
        }

        // POST: /ContactMessages/MarkProcessed
        [HttpPost("MarkProcessed")]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> MarkProcessed(int id)
        {
            var contact = await _context.ContactMessages
                .FirstOrDefaultAsync(item => item.Id == id);

            if (contact == null)
            {
                TempData["ErrorMessage"] =
                    "Không tìm thấy thông tin liên hệ.";

                return RedirectToAction(nameof(Index));
            }

            if (contact.Status == 1)
            {
                TempData["ErrorMessage"] =
                    "Liên hệ này đã được xử lý trước đó.";

                return RedirectToAction(nameof(Index));
            }

            // Đánh dấu đã xử lý trước
            contact.Status = 1;
            await _context.SaveChangesAsync();

            try
            {
                var customerName =
                    WebUtility.HtmlEncode(contact.FullName);

                var customerContent =
                    WebUtility.HtmlEncode(contact.Content);

                var emailContent = $@"
            <div style='
                font-family:Arial,sans-serif;
                max-width:650px;
                margin:auto;
                border:1px solid #dddddd;
                border-radius:10px;
                overflow:hidden;
            '>
                <div style='
                    background:#087443;
                    color:white;
                    padding:20px;
                '>
                    <h2 style='margin:0;'>
                        NhuY SmartHome
                    </h2>
                </div>

                <div style='padding:24px;'>
                    <p>
                        Xin chào <b>{customerName}</b>,
                    </p>

                    <p>
                        Thông tin liên hệ của bạn đã được
                        NhuY SmartHome tiếp nhận và xử lý.
                    </p>

                    <div style='
                        background:#f5f5f5;
                        padding:15px;
                        border-radius:8px;
                        margin:15px 0;
                    '>
                        <b>Nội dung bạn đã gửi:</b>
                        <p>{customerContent}</p>
                    </div>

                    <p>
                        Cảm ơn bạn đã liên hệ với chúng tôi.
                    </p>

                    <p>
                        Hotline: <b>0909.000.000</b><br />
                        Email: <b>nhuyisupport@gmail.com</b>
                    </p>
                </div>
            </div>
        ";

                await _emailService.SendEmailAsync(
                    contact.Email,
                    "Liên hệ của bạn đã được xử lý",
                    emailContent
                );

                TempData["SuccessMessage"] =
                    $"Đã xử lý và gửi email thông báo đến {contact.Email}.";
            }
            catch (Exception exception)
            {
                TempData["ErrorMessage"] =
                    "Đã chuyển trạng thái sang Đã xử lý, nhưng gửi email thất bại. "
                    + exception.Message;
            }

            return RedirectToAction(nameof(Index));
        }   
        // POST: /ContactMessages/Delete
        [HttpPost("Delete")]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> Delete(int id)
        {
            var contact = await _context.ContactMessages
                .FirstOrDefaultAsync(item => item.Id == id);

            if (contact == null)
            {
                return NotFound();
            }

            _context.ContactMessages.Remove(contact);
            await _context.SaveChangesAsync();

            TempData["SuccessMessage"] =
                "Xóa liên hệ khách hàng thành công.";

            return RedirectToAction(nameof(Index));
        }
    }
}
