using CMS.Data;
using CMS.Data.Entities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace CMS.Backend.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class ProductsController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public ProductsController(ApplicationDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public IActionResult GetAll()
        {
            var products = _context.Products
                .Include(p => p.CategoryProduct)
                .OrderByDescending(p => p.Id)
                .Select(p => new
                {
                    p.Id,
                    p.Name,
                    p.Description,
                    p.Price,
                    p.StockQuantity,
                    p.ImageUrl,
                    p.CategoryProductId,
                    p.IsHot,
                    p.IsSale,
                    p.SalePrice,
                    CategoryProductName = p.CategoryProduct != null ? p.CategoryProduct.Name : ""
                })
                .ToList();

            return Ok(products);
        }

        [HttpGet("latest")]
        public IActionResult GetLatestProducts()
        {
            var products = _context.Products
                .Include(p => p.CategoryProduct)
                .OrderByDescending(p => p.Id)
                .Take(3)
                .Select(p => new
                {
                    p.Id,
                    p.Name,
                    p.Description,
                    p.Price,
                    p.StockQuantity,
                    p.ImageUrl,
                    p.CategoryProductId,
                    p.IsHot,
                    p.IsSale,
                    p.SalePrice,
                    CategoryProductName = p.CategoryProduct != null ? p.CategoryProduct.Name : ""
                })
                .ToList();

            return Ok(products);
        }
        [HttpGet("best-sellers")]
        public IActionResult GetBestSellers()
        {
            var products = _context.OrderDetails
                .GroupBy(od => od.ProductId)
                .Select(group => new
                {
                    ProductId = group.Key,
                    TotalSold = group.Sum(od => od.Quantity)
                })
                .Join(
                    _context.Products,
                    sales => sales.ProductId,
                    product => product.Id,
                    (sales, product) => new
                    {
                        Product = product,
                        sales.TotalSold
                    }
                )
                .OrderByDescending(item => item.TotalSold)
                .ThenByDescending(item => item.Product.Id)
                .Take(3)
                .Select(item => new
                {
                    item.Product.Id,
                    item.Product.Name,
                    item.Product.Description,
                    item.Product.Price,
                    item.Product.StockQuantity,
                    item.Product.ImageUrl,
                    item.Product.CategoryProductId,
                    item.Product.IsHot,
                    item.Product.IsSale,
                    item.Product.SalePrice,
                    item.TotalSold,
                    CategoryProductName = item.Product.CategoryProduct != null
                        ? item.Product.CategoryProduct.Name
                        : ""
                })
                .ToList();

            return Ok(products);
        }

        [HttpGet("search")]
        public IActionResult Search(string keyword)
        {
            keyword = keyword?.Trim() ?? "";

            var products = _context.Products
                .Include(p => p.CategoryProduct)
                .Where(p => p.Name.Contains(keyword) || (p.Description != null && p.Description.Contains(keyword)))
                .OrderByDescending(p => p.Id)
                .Select(p => new
                {
                    p.Id,
                    p.Name,
                    p.Description,
                    p.Price,
                    p.StockQuantity,
                    p.ImageUrl,
                    p.CategoryProductId,
                    p.IsHot,
                    p.IsSale,
                    p.SalePrice,
                    CategoryProductName = p.CategoryProduct != null ? p.CategoryProduct.Name : ""
                })
                .ToList();

            return Ok(products);
        }


        [HttpGet("filter")]
        public IActionResult FilterProducts(decimal? minPrice, decimal? maxPrice, string? keyword, int? categoryId, string? type)
        {
            var query = _context.Products
                .Include(p => p.CategoryProduct)
                .AsQueryable();

            if (minPrice.HasValue)
            {
                query = query.Where(p => (p.IsSale && p.SalePrice.HasValue ? p.SalePrice.Value : p.Price) >= minPrice.Value);
            }

            if (maxPrice.HasValue)
            {
                query = query.Where(p => (p.IsSale && p.SalePrice.HasValue ? p.SalePrice.Value : p.Price) <= maxPrice.Value);
            }

            if (!string.IsNullOrWhiteSpace(keyword))
            {
                keyword = keyword.Trim();

                query = query.Where(p =>
                    p.Name.Contains(keyword) ||
                    (p.Description != null && p.Description.Contains(keyword))
                );
            }

            if (categoryId.HasValue)
            {
                query = query.Where(p => p.CategoryProductId == categoryId.Value);
            }

            if (type == "hot")
            {
                query = query.Where(p => p.IsHot);
            }

            if (type == "sale")
            {
                query = query.Where(p => p.IsSale);
            }

            var products = query
                .OrderByDescending(p => p.Id)
                .Select(p => new
                {
                    p.Id,
                    p.Name,
                    p.Description,
                    p.Price,
                    p.StockQuantity,
                    p.ImageUrl,
                    p.CategoryProductId,
                    p.IsHot,
                    p.IsSale,
                    p.SalePrice,
                    CategoryProductName = p.CategoryProduct != null ? p.CategoryProduct.Name : ""
                })
                .ToList();

            return Ok(products);
        }


        [HttpGet("{id:int}")]
        public IActionResult GetDetail(int id)
        {
            var product = _context.Products
                .Include(p => p.CategoryProduct)
                .Where(p => p.Id == id)
                .Select(p => new
                {
                    p.Id,
                    p.Name,
                    p.Description,
                    p.Price,
                    p.StockQuantity,
                    p.ImageUrl,
                    p.CategoryProductId,
                    CategoryProductName = p.CategoryProduct != null ? p.CategoryProduct.Name : ""
                })
                .FirstOrDefault();

            if (product == null)
            {
                return NotFound(new { message = "Không tìm thấy sản phẩm" });
            }

            return Ok(product);
        }

        [HttpGet("category/{categoryProductId}")]
        public IActionResult GetByCategory(int categoryProductId)
        {
            var products = _context.Products
                .Where(p => p.CategoryProductId == categoryProductId)
                .Select(p => new
                {
                    p.Id,
                    p.Name,
                    p.Price,
                    p.StockQuantity,
                    p.ImageUrl,
                    p.CategoryProductId
                })
                .ToList();

            return Ok(products);
        }

        [Authorize(Roles = "Admin")]
        [HttpPost]
        public IActionResult Create(Product model)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            _context.Products.Add(model);
            _context.SaveChanges();

            return CreatedAtAction(nameof(GetDetail), new { id = model.Id }, model);
        }

        [Authorize(Roles = "Admin")]
        [HttpPut("{id}")]
        public IActionResult Update(int id, Product model)
        {
            if (id != model.Id)
            {
                return BadRequest(new { message = "ID không khớp" });
            }

            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            var product = _context.Products.Find(id);

            if (product == null)
            {
                return NotFound(new { message = "Không tìm thấy sản phẩm" });
            }

            product.Name = model.Name;
            product.Description = model.Description;
            product.Price = model.Price;
            product.StockQuantity = model.StockQuantity;
            product.ImageUrl = model.ImageUrl;
            product.CategoryProductId = model.CategoryProductId;

            _context.SaveChanges();

            return Ok(product);
        }

        [Authorize(Roles = "Admin")]
        [HttpDelete("{id}")]
        public IActionResult Delete(int id)
        {
            var product = _context.Products.Find(id);

            if (product == null)
            {
                return NotFound(new { message = "Không tìm thấy sản phẩm" });
            }

            _context.Products.Remove(product);
            _context.SaveChanges();

            return Ok(new { message = "Xóa sản phẩm thành công" });
        }
    }
}