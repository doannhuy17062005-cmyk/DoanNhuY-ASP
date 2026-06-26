using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;

namespace CMS.Data.Entities
{
    // Class đại diện cho khách hàng
    public class Customer
    {
        // Khóa chính của khách hàng
        [Key]
        public int Id { get; set; }

        // Họ tên khách hàng
        [Required(ErrorMessage = "Họ tên khách hàng không được để trống")]
        [StringLength(200)]
        public string FullName { get; set; } = string.Empty;

        // Email khách hàng
        [Required(ErrorMessage = "Email không được để trống")]
        [EmailAddress(ErrorMessage = "Email không đúng định dạng")]
        [StringLength(255)]
        public string Email { get; set; } = string.Empty;

        // Số điện thoại khách hàng
        [StringLength(20)]
        public string? Phone { get; set; }

        // Địa chỉ khách hàng
        [StringLength(500)]
        public string? Address { get; set; }

        // Mật khẩu khách hàng (BCrypt)
        [Required(ErrorMessage = "Mật khẩu không được để trống")]
        [StringLength(255)]
        public string Password { get; set; } = string.Empty;

        // Danh sách đơn hàng của khách hàng
        public virtual ICollection<Order>? Orders { get; set; }
    }
}