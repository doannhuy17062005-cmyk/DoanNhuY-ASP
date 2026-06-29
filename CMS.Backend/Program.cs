
using CMS.Backend.Models;
using CMS.Backend.Services;
using CMS.Data;
using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);

// ==================== CẤU HÌNH SERVICES ====================

// CORS dành riêng cho ReactJS chạy tại localhost:3000
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowReactApp", policy =>
    {
        policy
            .WithOrigins("http://localhost:3000")
            .AllowAnyHeader()
            .AllowAnyMethod()
            .AllowCredentials();
    });
});

// MVC và API
builder.Services.AddControllersWithViews();

// Cookie Authentication
builder.Services
    .AddAuthentication(
        CookieAuthenticationDefaults.AuthenticationScheme
    )
    .AddCookie(options =>
    {
        options.LoginPath = "/Account/Login";
        options.AccessDeniedPath = "/Account/AccessDenied";

        options.ExpireTimeSpan =
            TimeSpan.FromMinutes(60);

        options.SlidingExpiration = true;

        /*
         * Cho phép Cookie được gửi giữa:
         * http://localhost:3000
         * và
         * https://localhost:7192
         */
        options.Cookie.SameSite =
            SameSiteMode.None;

        options.Cookie.SecurePolicy =
            CookieSecurePolicy.Always;

        options.Cookie.HttpOnly = true;
    });

builder.Services.AddAuthorization();

// Swagger
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

// DbContext
builder.Services.AddDbContext<ApplicationDbContext>(
    options =>
        options.UseSqlServer(
            builder.Configuration.GetConnectionString(
                "DefaultConnection"
            )
        )
);

// Email Settings
builder.Services.Configure<EmailSettings>(
    builder.Configuration.GetSection(
        "EmailSettings"
    )
);

builder.Services.AddScoped<
    IEmailService,
    EmailService
>();

var app = builder.Build();

// ==================== HTTP PIPELINE ====================

// Swagger
app.UseSwagger();

app.UseSwaggerUI(options =>
{
    options.SwaggerEndpoint(
        "/swagger/v1/swagger.json",
        "CMS API V1"
    );
});

// Xử lý lỗi ngoài môi trường Development
if (!app.Environment.IsDevelopment())
{
    app.UseExceptionHandler("/Home/Error");
    app.UseHsts();
}

app.UseHttpsRedirection();

app.UseStaticFiles();

app.UseRouting();

// CORS phải đặt sau UseRouting
// và trước Authentication/Authorization
app.UseCors("AllowReactApp");

app.UseAuthentication();

app.UseAuthorization();

// Route MVC mặc định
app.MapControllerRoute(
    name: "default",
    pattern:
        "{controller=Account}/{action=Login}/{id?}"
);

// Route API
app.MapControllers();

using (var scope = app.Services.CreateScope())
{
    var context = scope.ServiceProvider
        .GetRequiredService<ApplicationDbContext>();

    var user = context.Users
        .FirstOrDefault(u => u.Username == "admin");

    if (user != null)
    {
        user.PasswordHash =
            BCrypt.Net.BCrypt.HashPassword("Admin@123");

        context.SaveChanges();
    }
}

app.Run();

