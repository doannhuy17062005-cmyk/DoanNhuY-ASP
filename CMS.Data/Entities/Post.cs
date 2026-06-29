using System;
using System.ComponentModel.DataAnnotations.Schema;

namespace CMS.Data.Entities
{
    // Class đại diện cho bài viết
    public class Post
    {
        // Khóa chính của bài viết
        public int Id { get; set; }

        // Tiêu đề bài viết
        public string Title { get; set; } = string.Empty;

        // Nội dung bài viết lưu dưới dạng HTML
        [Column(TypeName = "nvarchar(max)")]
        public string Content { get; set; } = string.Empty;

        // Đường dẫn hình ảnh đại diện bài viết
        public string ImageUrl { get; set; } = string.Empty;

        // Ngày tạo bài viết
        public DateTime CreatedDate { get; set; } = DateTime.Now;

        // Khóa ngoại liên kết với danh mục
        public int CategoryId { get; set; }

        // Liên kết tới danh mục của bài viết
        public virtual Category Category { get; set; } = null!;
    }
}