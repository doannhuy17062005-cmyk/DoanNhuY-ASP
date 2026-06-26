/* Sinh viên: Đoàn Như Ý
* MSSV: 2123110511
* Lớp: CCQ2311M
* Ngày tạo: 16/05/2026
*/


using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace CMS.Data.Entities
{
    public class Category
    {
        public int Id { get; set; }
        public string Name { get; set; } = string.Empty;

        public string? Description { get; set; }

        public ICollection<Post> Posts { get; set; } = [];
    }
}