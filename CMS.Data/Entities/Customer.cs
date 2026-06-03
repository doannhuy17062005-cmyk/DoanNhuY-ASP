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

        // Họ tên khách hàng, bắt buộc nhập
        [Required(ErrorMessage = "Họ tên khách hàng không được để trống")]
        public string FullName { get; set; }

        // Email khách hàng, bắt buộc nhập và đúng định dạng email
        [Required(ErrorMessage = "Email không được để trống")]
        [EmailAddress(ErrorMessage = "Email không đúng định dạng")]
        public string Email { get; set; }

        // Số điện thoại khách hàng
        public string? Phone { get; set; }

        // Địa chỉ khách hàng
        public string? Address { get; set; }

        // Mật khẩu khách hàng, bắt buộc nhập
        [Required(ErrorMessage = "Mật khẩu không được để trống")]
        public string Password { get; set; }

        // Danh sách đơn hàng của khách hàng
        public virtual ICollection<Order>? Orders { get; set; }
    }
}