# Hệ thống Quản lý Nhà hàng trên Microsoft Azure (Cloud Restaurant RMS)

Ứng dụng web quản lý nhà hàng đa phân hệ xây dựng theo kiến trúc **MERN Stack + Socket.IO** và triển khai trọn gói trên nền tảng điện toán đám mây **Microsoft Azure**.

---

## 1. Kiến trúc & Nền tảng sử dụng

| Thành phần | Công nghệ / Dịch vụ Cloud | Vai trò |
| :--- | :--- | :--- |
| **Lưu trữ mã nguồn & CI/CD** | **GitHub** | Quản lý phiên bản và tự động triển khai sang Azure App Service |
| **Web Hosting & API (PaaS)** | **Microsoft Azure App Service** (Linux, Node 20 LTS) | Phục vụ đồng thời Frontend React (`frontend/dist`), REST API (`/api/*`) và Socket.IO trên cùng tên miền `https://<ten-app>.azurewebsites.net` |
| **Cơ sở dữ liệu đám mây (DBaaS)** | **Azure Cosmos DB for MongoDB (vCore)** *(hoặc **MongoDB Atlas** chọn nhà cung cấp **Microsoft Azure**)* | Lưu trữ dữ liệu bàn ăn, đặt bàn, thực đơn, đơn hàng, hóa đơn, ca làm việc, kho nguyên liệu và tài khoản |
| **Công cụ quản trị CSDL** | **MongoDB Compass** | Kết nối trực quan, kiểm tra và quản lý các collection trên Cloud |
| **Frontend** | React 18, Vite 5, Tailwind CSS 3, Axios, Socket.IO Client | Giao diện Single Page Application cho 6 phân hệ nghiệp vụ |
| **Backend** | Node.js, Express 4, Mongoose 8, Socket.IO Server, JWT, bcryptjs | RESTful API, xác thực, nghiệp vụ nhà hàng và đồng bộ thời gian thực |
| **Dịch vụ bổ trợ (tùy chọn)** | Cloudinary, VietQR | Lưu trữ ảnh thực đơn và sinh mã QR chuyển khoản động |

---

## 2. Sáu phân hệ nghiệp vụ chính

1. **Lễ tân (`reception`):** Sơ đồ bàn theo khu vực, đặt bàn trước (Reservation), danh sách khách chờ (Waitlist), check-in.
2. **Phục vụ (`waiter`):** Mở bàn theo số khách, gọi món POS, chuyển bàn, ghép bàn, tạm tính, hủy món có kiểm soát.
3. **Đầu bếp & Quầy Bar (`kitchen`):** Màn hình KDS nhận đơn thời gian thực, cập nhật trạng thái món, sổ tay công thức SOP, báo hết món khẩn cấp (86ing).
4. **Thu ngân (`cashier`):** Tính tiền tự động (chiết khấu, VAT, phụ thu), in phiếu tạm tính khổ 80mm, sinh mã VietQR, quản lý mở/chốt ca.
5. **Quản lý (`manager`):** Báo cáo doanh thu, phân tích giá Cost & lợi nhuận, quản lý kho & lịch sử nhập hàng, chi phí điện nước, nhật ký Audit Log.
6. **Quản lý tài khoản (`accounts` – Chủ nhà hàng):** Duyệt/khóa/xóa tài khoản nhân viên, phân quyền vai trò và bảo vệ chuyển vai trò bằng mã PIN.

*(Khi demo thuyết trình, có thể đăng nhập bằng tài khoản chủ nhà hàng mặc định `qanh4` / mật khẩu `2006` để chuyển nhanh giữa tất cả 6 phân hệ.)*

---

## 3. Chạy ứng dụng ở môi trường Local

### Yêu cầu
- Node.js >= 18 (khuyến nghị Node 20 LTS)
- Chuỗi kết nối MongoDB (local hoặc đám mây)

### Các bước chạy
```bash
# 1. Cài đặt phụ thuộc cho backend và frontend
npm run install:all

# 2. Tạo file .env từ file mẫu và điền MONGODB_URI, JWT_SECRET
# (backend/.env và frontend/.env)

# 3. Nạp dữ liệu mẫu (tùy chọn)
npm run seed

# 4. Chạy Backend (terminal 1 - cổng 5000)
cd backend && npm run dev

# 5. Chạy Frontend (terminal 2 - cổng 5173)
cd frontend && npm run dev
```

Hoặc chạy thử chế độ **Production hợp nhất** giống trên Microsoft Azure App Service:
```bash
npm run build
npm start
# Truy cập: http://localhost:5000
# Kiểm tra API: http://localhost:5000/api/health
```

---

## 4. Triển khai lên Microsoft Azure

Xem hướng dẫn chi tiết từng bước (kèm cấu hình biến môi trường, lưu ý CSDL và kiểm thử) tại [HUONG_DAN_TRIEN_KHAI_CLOUD.md](./HUONG_DAN_TRIEN_KHAI_CLOUD.md).
