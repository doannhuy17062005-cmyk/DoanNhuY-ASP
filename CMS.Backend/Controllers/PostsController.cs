using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using CMS.Data;

namespace CMS.Backend.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class PostsController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public PostsController(ApplicationDbContext context)
        {
            _context = context;
        }

        // 1. API lấy toàn bộ danh sách bài viết
        [HttpGet]
        public IActionResult GetAll()
        {
            var posts = _context.Posts
                .OrderByDescending(p => p.CreatedDate)
                .Select(p => new {
                    p.Id,
                    p.Title,
                    p.ImageUrl,
                    p.CreatedDate,
                    CategoryName = p.Category != null ? p.Category.Name : "Không có danh mục"
                })
                .ToList();

            return Ok(posts);
        }

        // 2. API lấy danh sách bài viết theo Danh mục (Mới cập nhật)
        // Đường dẫn gọi API sẽ là: https://localhost:xxxx/api/posts/category/{categoryId}
        [HttpGet("category/{categoryId}")]
        public IActionResult GetByCategory(int categoryId)
        {
            // Lọc các bài viết có CategoryId trùng với ID truyền vào từ URL
            var posts = _context.Posts
                .Where(p => p.CategoryId == categoryId)
                .OrderByDescending(p => p.CreatedDate) // Sắp xếp bài mới nhất lên đầu cho đồng bộ
                .Select(p => new {
                    p.Id,
                    p.Title,
                    p.ImageUrl,
                    p.CreatedDate // Đã sửa từ CreatedAt sang CreatedDate để không bị lỗi build
                })
                .ToList();

            return Ok(posts);
        }
        [HttpGet("{id}")]
        public IActionResult GetById(int id)
        {
            var post = _context.Posts
                .Include(p => p.Category)
                .Where(p => p.Id == id)
                .Select(p => new
                {
                    id = p.Id,
                    title = p.Title,
                    content = p.Content,
                    imageUrl = p.ImageUrl,
                    createdDate = p.CreatedDate,
                    categoryName = p.Category != null
                        ? p.Category.Name
                        : "Chưa có danh mục"
                })
                .FirstOrDefault();

            if (post == null)
            {
                return NotFound(new
                {
                    message = "Không tìm thấy bài viết."
                });
            }

            return Ok(post);
        }

    }
}