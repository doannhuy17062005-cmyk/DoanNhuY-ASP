using CMS.Data;
using Grpc.Core;
using Microsoft.EntityFrameworkCore;

namespace CMS.gRPCService.Services
{
    public class CategoryGrpcService : CategoryGrpc.CategoryGrpcBase
    {
        private readonly ApplicationDbContext _context;

        public CategoryGrpcService(ApplicationDbContext context)
        {
            _context = context;
        }

        public override async Task<CategoryReply> GetDetail(
            CategoryIdRequest request,
            ServerCallContext context)
        {
            var category = await _context.CategoriesProducts
                .AsNoTracking()
                .FirstOrDefaultAsync(c => c.Id == request.Id);

            if (category == null)
            {
                throw new RpcException(
                    new Status(
                        StatusCode.NotFound,
                        $"Không tìm thấy danh mục có ID {request.Id}."
                    )
                );
            }

            return new CategoryReply
            {
                Id = category.Id,
                Name = category.Name ?? string.Empty,
                Description = category.Description ?? string.Empty
            };
        }

        public override async Task<CategoryListReply> GetAll(
            EmptyRequest request,
            ServerCallContext context)
        {
            var categories = await _context.CategoriesProducts
                .AsNoTracking()
                .OrderByDescending(c => c.Id)
                .ToListAsync();

            var result = new CategoryListReply();

            foreach (var category in categories)
            {
                result.Categories.Add(
                    new CategoryReply
                    {
                        Id = category.Id,
                        Name = category.Name ?? string.Empty,
                        Description = category.Description ?? string.Empty
                    }
                );
            }

            return result;
        }
    }
}