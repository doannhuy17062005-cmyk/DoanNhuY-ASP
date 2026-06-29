using CMS.Data;
using Microsoft.AspNetCore.Mvc;

namespace CMS.Backend.Controllers
{
    [Route("api/Advertisements")]
    [ApiController]
    public class AdvertisementsApiController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public AdvertisementsApiController(
            ApplicationDbContext context
        )
        {
            _context = context;
        }

        [HttpGet]
        public IActionResult GetAll()
        {
            var now = DateTime.Now;

            var advertisements =
                _context.Advertisements
                    .Where(a =>
                        a.IsActive &&
                        (
                            a.StartDate == null ||
                            a.StartDate <= now
                        ) &&
                        (
                            a.EndDate == null ||
                            a.EndDate >= now
                        )
                    )
                    .OrderBy(a => a.SortOrder)
                    .ThenByDescending(a => a.Id)
                    .Select(a => new
                    {
                        a.Id,
                        a.Title,
                        a.Description,
                        a.ImageUrl,
                        a.ButtonText,
                        a.LinkUrl,
                        a.SortOrder
                    })
                    .ToList();

            return Ok(advertisements);
        }

        [HttpGet("{id}")]
        public IActionResult GetById(int id)
        {
            var advertisement =
                _context.Advertisements
                    .Where(a => a.Id == id)
                    .Select(a => new
                    {
                        a.Id,
                        a.Title,
                        a.Description,
                        a.ImageUrl,
                        a.ButtonText,
                        a.LinkUrl,
                        a.SortOrder,
                        a.IsActive,
                        a.StartDate,
                        a.EndDate
                    })
                    .FirstOrDefault();

            if (advertisement == null)
            {
                return NotFound(new
                {
                    message =
                        "Không tìm thấy banner"
                });
            }

            return Ok(advertisement);
        }
    }
}