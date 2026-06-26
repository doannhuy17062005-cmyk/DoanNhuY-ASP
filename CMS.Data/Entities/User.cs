using System.ComponentModel.DataAnnotations;

namespace CMS.Data.Entities
{
    // Class đại diện cho người dùng hệ thống
    public class User
    {
        // Khóa chính
        public int Id { get; set; }

        // Tên đăng nhập
        [Required]
        [StringLength(100)]
        public string Username { get; set; } = string.Empty;

        // Mật khẩu đã mã hóa BCrypt
        [Required]
        [StringLength(255)]
        public string PasswordHash { get; set; } = string.Empty;

        // Họ tên
        [Required]
        [StringLength(200)]
        public string FullName { get; set; } = string.Empty;

        // Vai trò: Admin, Editor
        [Required]
        [StringLength(50)]
        public string Role { get; set; } = string.Empty;
    }
}