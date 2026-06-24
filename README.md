# NhuY SmartHome

## 1. Giới thiệu

NhuY SmartHome là website bán linh kiện điện tử, Arduino, ESP32, cảm biến, module relay và các thiết bị IoT phục vụ sinh viên học tập, thực hành và làm đồ án.

Hệ thống được xây dựng theo mô hình Full-stack, gồm:

* Backend ASP.NET Core MVC và Web API.
* Frontend ReactJS.
* Cơ sở dữ liệu Microsoft SQL Server.
* Entity Framework Core để thao tác dữ liệu.
* Phân quyền Admin và Editor.
* Trang bán hàng dành cho khách hàng.

## 2. Công nghệ sử dụng

### Backend

* ASP.NET Core
* ASP.NET Core MVC
* ASP.NET Core Web API
* Entity Framework Core
* SQL Server
* Cookie Authentication
* Authorization theo vai trò
* BCrypt mã hóa mật khẩu
* Swagger
* gRPC

### Frontend

* ReactJS
* React Router DOM
* Axios
* JavaScript
* HTML5
* CSS3

## 3. Cấu trúc dự án

```text
DoanNhuY/
├── CMS.Backend/       # ASP.NET Core MVC, Web API và trang quản trị
├── CMS.Data/          # Entity, DbContext và Migration
├── cms.frontend/      # Giao diện ReactJS
├── .gitignore
├── README.md
└── DoanNhuY.slnx
```

## 4. Chức năng chính

### Khách hàng

* Xem danh sách sản phẩm.
* Xem sản phẩm hot và sản phẩm sale.
* Xem chi tiết sản phẩm.
* Tìm kiếm sản phẩm.
* Đăng ký và đăng nhập.
* Thêm sản phẩm vào giỏ hàng.
* Tăng hoặc giảm số lượng sản phẩm.
* Đặt hàng và thanh toán khi nhận hàng.
* Xem danh sách bài viết công nghệ.
* Xem chi tiết bài viết.
* Gửi thông tin liên hệ.
* Đăng ký nhận thông tin khuyến mãi.

### Admin và Editor

* Đăng nhập trang quản trị.
* Quản lý danh mục bài viết.
* Quản lý bài viết.
* Quản lý danh mục sản phẩm.
* Quản lý sản phẩm.
* Quản lý khách hàng.
* Quản lý đơn hàng.
* Quản lý chi tiết đơn hàng.
* Quản lý liên hệ khách hàng.
* Quản lý email nhận khuyến mãi.
* Phân quyền Admin và Editor.

## 5. Yêu cầu cài đặt

Cần cài đặt các phần mềm sau:

* Visual Studio 2022.
* .NET SDK.
* Microsoft SQL Server.
* SQL Server Management Studio.
* Node.js và npm.
* Git.

## 6. Hướng dẫn chạy Backend

### Bước 1: Mở Solution

Mở file:

```text
DoanNhuY.slnx
```

bằng Visual Studio.

### Bước 2: Cấu hình Connection String

Mở file:

```text
CMS.Backend/appsettings.json
```

Cập nhật chuỗi kết nối SQL Server phù hợp với máy đang sử dụng.

Ví dụ:

```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=PC\\SQLEXPRESS;Database=ThaiCMS_DB;Trusted_Connection=True;TrustServerCertificate=True;"
  }
}
```

Thay `PC\\SQLEXPRESS` bằng tên SQL Server trên máy nếu khác.

### Bước 3: Cập nhật cơ sở dữ liệu

Mở Visual Studio, chọn:

```text
Tools
→ NuGet Package Manager
→ Package Manager Console
```

Chạy lệnh:

```powershell
Update-Database -Project CMS.Data -StartupProject CMS.Backend
```

### Bước 4: Chọn Startup Project

Trong Solution Explorer:

1. Nhấn chuột phải vào project `CMS.Backend`.
2. Chọn `Set as Startup Project`.

### Bước 5: Chạy Backend

Nhấn:

```text
F5
```

hoặc nút Run trong Visual Studio.

Địa chỉ Backend:

```text
https://localhost:7192
```

Địa chỉ Swagger:

```text
https://localhost:7192/swagger
```

## 7. Hướng dẫn chạy Frontend

### Bước 1: Mở Terminal

Mở Terminal hoặc Command Prompt tại thư mục dự án.

Di chuyển vào thư mục Frontend:

```powershell
cd cms.frontend
```

### Bước 2: Cài đặt thư viện

Chỉ cần chạy ở lần đầu:

```powershell
npm install
```

### Bước 3: Cấu hình địa chỉ Backend

Tạo file:

```text
cms.frontend/.env
```

Nội dung:

```env
REACT_APP_API_URL=https://localhost:7192
```

### Bước 4: Chạy Frontend

```powershell
npm start
```

Địa chỉ Frontend:

```text
http://localhost:3000
```

## 8. Thứ tự chạy dự án

Để website hoạt động đúng, chạy theo thứ tự:

1. Khởi động SQL Server.
2. Chạy project `CMS.Backend` bằng phím `F5`.
3. Kiểm tra Backend tại `https://localhost:7192`.
4. Mở Terminal trong thư mục `cms.frontend`.
5. Chạy `npm start`.
6. Truy cập `http://localhost:3000`.

## 9. Một số địa chỉ quan trọng

```text
Frontend:
http://localhost:3000

Backend:
https://localhost:7192

Swagger:
https://localhost:7192/swagger

Trang quản trị:
https://localhost:7192/Account/Login
```

## 10. Lưu ý

* Phải chạy Backend trước khi chạy Frontend.
* Nếu React không gọi được API, kiểm tra Backend có đang chạy không.
* Kiểm tra đúng cổng `7192`.
* Kiểm tra chính sách CORS trong `Program.cs`.
* Không đưa file `.env`, mật khẩu Gmail hoặc thông tin bảo mật lên GitHub.
* Không đưa các thư mục `node_modules`, `bin` và `obj` lên GitHub.

## 11. Thông tin sinh viên

* Họ và tên: Đoàn Như Ý
* MSSV: 2123110511
* Lớp: CCQ2311M
* Môn học: Chuyên đề ASP.NET
* Năm thực hiện: 2026
