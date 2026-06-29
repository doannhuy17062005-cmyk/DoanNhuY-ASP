using CMS.Data;
using CMS.Data.Entities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace CMS.Backend.Controllers
{
    [Authorize(Roles = "Admin,Editor")]
    public class AdvertisementController : Controller
    {
        private readonly ApplicationDbContext _context;
        private readonly IWebHostEnvironment _environment;

        public AdvertisementController(
            ApplicationDbContext context,
            IWebHostEnvironment environment
        )
        {
            _context = context;
            _environment = environment;
        }

        public IActionResult Index()
        {
            var advertisements = _context.Advertisements
                .OrderBy(a => a.SortOrder)
                .ThenByDescending(a => a.Id)
                .ToList();

            return View(advertisements);
        }

        public IActionResult Create()
        {
            return View();
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public IActionResult Create(
     Advertisement model,
     IFormFile? imageFile
 )
        {
            if (
                model.EndDate.HasValue &&
                model.StartDate.HasValue &&
                model.EndDate < model.StartDate
            )
            {
                ModelState.AddModelError(
                    "EndDate",
                    "Ngày kết thúc phải lớn hơn ngày bắt đầu"
                );
            }

            if (imageFile == null || imageFile.Length == 0)
            {
                ModelState.AddModelError(
                    "",
                    "Vui lòng chọn ảnh banner"
                );
            }

            if (!ModelState.IsValid)
            {
                return View(model);
            }

            var allowedExtensions =
                new[] { ".jpg", ".jpeg", ".png", ".webp" };

            var extension =
                Path.GetExtension(
                    imageFile!.FileName
                ).ToLower();

            if (!allowedExtensions.Contains(extension))
            {
                ModelState.AddModelError(
                    "",
                    "Ảnh chỉ được phép có định dạng JPG, JPEG, PNG hoặc WEBP"
                );

                return View(model);
            }

            if (imageFile.Length > 5 * 1024 * 1024)
            {
                ModelState.AddModelError(
                    "",
                    "Dung lượng ảnh không được vượt quá 5 MB"
                );

                return View(model);
            }

            var folderPath = Path.Combine(
                _environment.WebRootPath,
                "uploads",
                "banners"
            );

            if (!Directory.Exists(folderPath))
            {
                Directory.CreateDirectory(folderPath);
            }

            var fileName =
                Guid.NewGuid().ToString() +
                extension;

            var filePath = Path.Combine(
                folderPath,
                fileName
            );

            using (var stream =
                new FileStream(
                    filePath,
                    FileMode.Create
                ))
            {
                imageFile.CopyTo(stream);
            }

            model.ImageUrl =
                "/uploads/banners/" + fileName;

            model.ButtonText = null;
            model.LinkUrl = null;
            model.CreatedDate = DateTime.Now;

            _context.Advertisements.Add(model);
            _context.SaveChanges();

            TempData["Success"] =
                "Thêm banner thành công";

            return RedirectToAction(nameof(Index));
        }

       

        [HttpPost]
        [ValidateAntiForgeryToken]
        public IActionResult Delete(int id)
        {
            var advertisement =
                _context.Advertisements.Find(id);

            if (advertisement == null)
            {
                return NotFound();
            }

            _context.Advertisements.Remove(advertisement);
            _context.SaveChanges();

            TempData["Success"] =
                "Xóa banner thành công";

            return RedirectToAction(nameof(Index));
        }
        // GET: /Advertisement/Edit/1
        [HttpGet]
        public IActionResult Edit(int id)
        {
            var advertisement =
                _context.Advertisements.Find(id);

            if (advertisement == null)
            {
                return NotFound();
            }

            return View(advertisement);
        }
        // POST: /Advertisement/Edit/1
        [HttpPost]
        [ValidateAntiForgeryToken]
        public IActionResult Edit(
            int id,
            Advertisement model,
            IFormFile? imageFile
        )
        {
            if (id != model.Id)
            {
                return BadRequest();
            }

            var advertisement =
                _context.Advertisements.Find(id);

            if (advertisement == null)
            {
                return NotFound();
            }

            if (
                model.StartDate.HasValue &&
                model.EndDate.HasValue &&
                model.EndDate < model.StartDate
            )
            {
                ModelState.AddModelError(
                    "EndDate",
                    "Ngày kết thúc phải lớn hơn ngày bắt đầu"
                );
            }

            if (!ModelState.IsValid)
            {
                model.ImageUrl =
                    advertisement.ImageUrl;

                return View(model);
            }

            advertisement.Title =
                model.Title;

            advertisement.Description =
                model.Description;

            advertisement.SortOrder =
                model.SortOrder;

            advertisement.IsActive =
                model.IsActive;

            advertisement.StartDate =
                model.StartDate;

            advertisement.EndDate =
                model.EndDate;

            if (
                imageFile != null &&
                imageFile.Length > 0
            )
            {
                var allowedExtensions =
                    new[]
                    {
                ".jpg",
                ".jpeg",
                ".png",
                ".webp"
                    };

                var extension =
                    Path.GetExtension(
                        imageFile.FileName
                    ).ToLower();

                if (!allowedExtensions.Contains(extension))
                {
                    ModelState.AddModelError(
                        "",
                        "Ảnh chỉ được phép có định dạng JPG, JPEG, PNG hoặc WEBP"
                    );

                    model.ImageUrl =
                        advertisement.ImageUrl;

                    return View(model);
                }

                if (
                    imageFile.Length >
                    5 * 1024 * 1024
                )
                {
                    ModelState.AddModelError(
                        "",
                        "Dung lượng ảnh không được vượt quá 5 MB"
                    );

                    model.ImageUrl =
                        advertisement.ImageUrl;

                    return View(model);
                }

                var folderPath =
                    Path.Combine(
                        _environment.WebRootPath,
                        "uploads",
                        "banners"
                    );

                if (!Directory.Exists(folderPath))
                {
                    Directory.CreateDirectory(
                        folderPath
                    );
                }

                var fileName =
                    Guid.NewGuid().ToString() +
                    extension;

                var filePath =
                    Path.Combine(
                        folderPath,
                        fileName
                    );

                using (
                    var stream =
                        new FileStream(
                            filePath,
                            FileMode.Create
                        )
                )
                {
                    imageFile.CopyTo(stream);
                }

                advertisement.ImageUrl =
                    "/uploads/banners/" +
                    fileName;
            }

            // Không còn dùng hai trường này
            advertisement.ButtonText = null;
            advertisement.LinkUrl = null;

            _context.SaveChanges();

            TempData["Success"] =
                "Cập nhật banner thành công";

            return RedirectToAction(
                nameof(Index)
            );
        }
    }
}