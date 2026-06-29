
using CMS.Data;
using CMS.Data.Entities;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace CMS.Backend.Controllers
{
    [ApiController]
    [Route("api/price-ranges")]
    public class PriceRangesController(
        ApplicationDbContext context
    ) : ControllerBase
    {
        private readonly ApplicationDbContext _context = context;

        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var priceRanges = await _context.PriceRanges
                .AsNoTracking()
                .Where(x => x.IsActive)
                .OrderBy(x => x.DisplayOrder)
                .ThenBy(x => x.MinPrice)
                .ToListAsync();

            return Ok(priceRanges);
        }

        [HttpGet("admin")]
        public async Task<IActionResult> GetAllForAdmin()
        {
            var priceRanges = await _context.PriceRanges
                .AsNoTracking()
                .OrderBy(x => x.DisplayOrder)
                .ThenBy(x => x.MinPrice)
                .ToListAsync();

            return Ok(priceRanges);
        }

        [HttpPost]
        public async Task<IActionResult> Create(
            PriceRange model
        )
        {
            model.Name = model.Name.Trim();

            if (model.MinPrice < 0)
            {
                return BadRequest(new
                {
                    message = "Giá từ không được nhỏ hơn 0."
                });
            }

            if (
                model.MaxPrice.HasValue &&
                model.MaxPrice.Value <= model.MinPrice
            )
            {
                return BadRequest(new
                {
                    message = "Giá đến phải lớn hơn giá từ."
                });
            }

            bool nameExists = await _context.PriceRanges
                .AnyAsync(x =>
                    EF.Functions.Collate(
                        x.Name,
                        "SQL_Latin1_General_CP1_CI_AS"
                    ) == model.Name
                );

            if (nameExists)
            {
                return BadRequest(new
                {
                    message = "Tên khoảng giá đã tồn tại."
                });
            }

            _context.PriceRanges.Add(model);
            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Thêm khoảng giá thành công.",
                data = model
            });
        }

        [HttpPut("{id:int}")]
        public async Task<IActionResult> Update(
            int id,
            PriceRange model
        )
        {
            var priceRange = await _context.PriceRanges
                .FindAsync(id);

            if (priceRange == null)
            {
                return NotFound(new
                {
                    message = "Không tìm thấy khoảng giá."
                });
            }

            model.Name = model.Name.Trim();

            if (model.MinPrice < 0)
            {
                return BadRequest(new
                {
                    message = "Giá từ không được nhỏ hơn 0."
                });
            }

            if (
                model.MaxPrice.HasValue &&
                model.MaxPrice.Value <= model.MinPrice
            )
            {
                return BadRequest(new
                {
                    message = "Giá đến phải lớn hơn giá từ."
                });
            }

            bool nameExists = await _context.PriceRanges
                .AnyAsync(x =>
                    x.Id != id &&
                    EF.Functions.Collate(
                        x.Name,
                        "SQL_Latin1_General_CP1_CI_AS"
                    ) == model.Name
                );

            if (nameExists)
            {
                return BadRequest(new
                {
                    message = "Tên khoảng giá đã tồn tại."
                });
            }

            priceRange.Name = model.Name;
            priceRange.MinPrice = model.MinPrice;
            priceRange.MaxPrice = model.MaxPrice;
            priceRange.DisplayOrder = model.DisplayOrder;
            priceRange.IsActive = model.IsActive;

            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Cập nhật khoảng giá thành công.",
                data = priceRange
            });
        }

        [HttpDelete("{id:int}")]
        public async Task<IActionResult> Delete(int id)
        {
            var priceRange = await _context.PriceRanges
                .FindAsync(id);

            if (priceRange == null)
            {
                return NotFound(new
                {
                    message = "Không tìm thấy khoảng giá."
                });
            }

            _context.PriceRanges.Remove(priceRange);
            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Xóa khoảng giá thành công."
            });
        }
    }
}
