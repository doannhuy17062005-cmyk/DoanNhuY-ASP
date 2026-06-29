using System;
using System.ComponentModel.DataAnnotations;

namespace CMS.Data.Entities
{
    public class PromotionSubscriber
    {
        [Key]
        public int Id { get; set; }

        [Required]
        [EmailAddress]
        [StringLength(150)]
        public string Email { get; set; } = string.Empty;

        public DateTime CreatedAt { get; set; } = DateTime.Now;

        public bool IsActive { get; set; } = true;
    }
}