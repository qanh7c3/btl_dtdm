# CÔNG NGHỆ, CẤU TRÚC VÀ NỀN TẢNG DỰ ÁN (CLOUD RESTAURANT RMS)

Tài liệu này tổng hợp nền tảng hạ tầng, công nghệ cốt lõi và cấu trúc kiến trúc phần mềm của hệ thống **Cloud Restaurant RMS** triển khai hợp nhất trên **Microsoft Azure**.

---

## 1. NỀN TẢNG HẠ TẦNG & DỊCH VỤ ĐÁM MÂY

Hệ thống được triển khai gọn gàng trên mô hình chuẩn **GitHub + Microsoft Azure App Service + Cloud Database trên Azure**:

| Hạng Mục | Nền Tảng / Dịch Vụ | Mục Đích Sử Dụng |
| :--- | :--- | :--- |
| **Kiến Trúc Cốt Lõi** | **MERN Stack** | MongoDB + Express.js + React.js + Node.js |
| **Web Hosting & API (PaaS)** | **Microsoft Azure App Service** (Linux, Node 20 LTS) | Phục vụ hợp nhất Frontend React (`frontend/dist`), REST API (`/api/*`) và WebSocket trên cùng tên miền `https://<ten-app>.azurewebsites.net` |
| **Giao Tiếp Thời Gian Thực** | **Socket.IO (WebSocket)** | Đồng bộ trạng thái giữa các phân hệ (bật `Web sockets: On` trên Azure App Service, hỗ trợ fallback `polling`) |
| **Cơ Sở Dữ Liệu Đám Mây (DBaaS)** | **Azure Cosmos DB for MongoDB (vCore)** *(hoặc **MongoDB Atlas** chọn Cloud Provider **Microsoft Azure**)* | Lưu trữ dữ liệu bàn ăn, đặt bàn, thực đơn, đơn hàng, hóa đơn, ca làm việc, kho nguyên liệu và tài khoản |
| **Quản Trị Cơ Sở Dữ Liệu** | **MongoDB Compass** | Kết nối, truy vấn và kiểm tra trực quan các collection trên Cloud |
| **Quản Lý Mã Nguồn & CI/CD** | **GitHub** | Lưu trữ mã nguồn và tự động build/deploy qua Azure App Service **Deployment Center** |
| **Dịch Vụ Bổ Trợ (tùy chọn)** | **Cloudinary**, **VietQR / NAPAS 247** | Lưu trữ ảnh thực đơn trên CDN và sinh mã QR chuyển khoản động |

---

## 2. CÔNG NGHỆ CỐT LÕI (TECHNOLOGY STACK)

### 2.1. Phía Máy Khách (Frontend Stack)
- **React 18:** Xây dựng giao diện người dùng dạng Single Page Application (SPA) theo Component.
- **Vite 5:** Công cụ dev server và đóng gói bundle tĩnh (`frontend/dist`) tối ưu.
- **Tailwind CSS 3:** Framework CSS utility-first xây dựng giao diện đáp ứng cho máy tính bảng, POS và desktop.
- **Lucide React:** Bộ icon vector thống nhất cho toàn hệ thống.
- **Axios:** Gửi HTTP Request RESTful API (ở production tự gọi cùng origin `/api`).
- **Socket.IO Client 4:** Kết nối thời gian thực cùng origin với máy chủ Azure App Service.

### 2.2. Phía Máy Chủ (Backend Stack)
- **Node.js (v18+ / khuyến nghị v20 LTS):** Môi trường thực thi JavaScript phía server.
- **Express.js 4:** Cung cấp RESTful API (`/api/*`), middleware bảo mật header và phục vụ file tĩnh `frontend/dist` kèm SPA fallback.
- **Mongoose 8:** ODM làm việc với MongoDB, định nghĩa 13 Schema và validation dữ liệu.
- **Socket.IO Server 4:** Tích hợp trực tiếp vào HTTP Server, hỗ trợ `['websocket', 'polling']`.
- **JWT & bcryptjs:** Mã hóa mật khẩu và xác thực phiên đăng nhập.
- **Multer & Cloudinary Storage:** Tùy chọn tải ảnh thực đơn lên đám mây Cloudinary.

---

## 3. CẤU TRÚC 6 PHÂN HỆ NGHIỆP VỤ

Hệ thống phân quyền và chuyên môn hóa thành **6 phân hệ** tương ứng trong `frontend/src/App.jsx`:

1. **Phân Hệ 1: Lễ Tân (`reception`)**
   - Quản lý sơ đồ bàn theo 4 khu vực (Tầng 1, Sân vườn, Phòng lạnh, Phòng VIP).
   - Nghiệp vụ đặt bàn trước (`Reservation`), danh sách khách chờ (`Waitlist`) và check-in xếp bàn.

2. **Phân Hệ 2: Nhân Viên Phục Vụ (`waiter`)**
   - Mở bàn theo số lượng khách thực tế, gọi món trên giao diện POS với thực đơn 30 món.
   - Chuyển bàn, ghép bàn, xem tạm tính và hủy món có kiểm soát lý do.

3. **Phân Hệ 3: Đầu Bếp & Quầy Bar (`kitchen`)**
   - Màn hình Kitchen Display System (KDS) nhận đơn thời gian thực theo FIFO.
   - Cập nhật tiến độ món: Chờ nấu → Đang nấu → Hoàn thành.
   - Sổ tay công thức SOP 4 bước và chức năng báo hết món khẩn cấp (**86ing**).

4. **Phân Hệ 4: Thu Ngân (`cashier`)**
   - Tính tiền tự động (chiết khấu, VAT, phụ thu) và in tạm tính chuẩn khổ 80mm.
   - Sinh mã **VietQR** chuyển khoản động theo số tiền hóa đơn.
   - Quản lý mở ca, chốt ca và đối soát tiền mặt cuối ca.

5. **Phân Hệ 5: Quản Lý (`manager`)**
   - Theo dõi doanh thu, lượt khách và lợi nhuận.
   - Phân tích giá Cost & biên lợi nhuận 30 món.
   - Quản lý kho nguyên liệu, lịch sử nhập hàng, chi phí điện nước và nhật ký chống gian lận (`AuditLog`).
   - Chức năng đặt lại dữ liệu vận hành nhà hàng có khóa bảo mật.

6. **Phân Hệ 6: Quản Lý Tài Khoản (`accounts` – Chủ sở hữu)**
   - Quản trị tài khoản nhân viên (duyệt, khóa, xóa, phân quyền vị trí).
   - Đăng ký gói dịch vụ và bảo vệ chuyển vai trò bằng hộp thoại mã PIN (`PinModal`).

---

## 4. CẤU TRÚC THƯ MỤC DỰ ÁN

```text
app_quan_ly_nha_hang/
├── backend/                              # Máy chủ Node.js Express & Socket.IO
│   ├── src/
│   │   ├── config/
│   │   │   ├── cloudinary.js             # Cấu hình Cloudinary (tùy chọn)
│   │   │   └── db.js                     # Kết nối MongoDB (có cache & seed user mặc định)
│   │   ├── controllers/                  # 12 controllers xử lý nghiệp vụ
│   │   ├── models/                       # 13 Mongoose models
│   │   ├── routes/
│   │   │   └── api.js                    # Định tuyến REST API (/api/*)
│   │   ├── seeds/
│   │   │   ├── reset30Dishes.js          # Nạp 30 món mẫu
│   │   │   └── seedData.js               # Khởi tạo dữ liệu mẫu đầy đủ
│   │   ├── app.js                        # Cấu hình Express, API & phục vụ frontend/dist
│   │   └── server.js                     # Điểm khởi chạy HTTP Server & Socket.IO
│   ├── .env.example                      # Biến môi trường mẫu (Azure)
│   └── package.json
│
├── frontend/                             # Ứng dụng React 18 + Vite 5 + Tailwind CSS
│   ├── public/
│   │   ├── assets/
│   │   └── logo.png
│   ├── src/
│   │   ├── components/                   # AuthModal, PinModal, Navbar, Footer, RecipeModal
│   │   ├── data/                         # Dữ liệu mẫu mặc định (defaultMenu30, defaultInventory...)
│   │   ├── pages/                        # 6 phân hệ + OrderModal + ReportsPage
│   │   ├── services/
│   │   │   ├── api.js                    # Axios client (same-origin /api ở production)
│   │   │   ├── authStorage.js            # Quản lý phiên đăng nhập phía client
│   │   │   └── socket.js                 # Socket.IO client (same-origin ở production)
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   └── package.json
│
├── package.json                          # Script gốc cho Azure App Service (install:all, build, start, seed)
├── README.md                             # Tổng quan dự án
├── CONG_NGHE_VA_CAU_TRUC.md              # Tài liệu công nghệ & kiến trúc (file này)
├── HUONG_DAN_TRIEN_KHAI_CLOUD.md         # Hướng dẫn deploy lên Microsoft Azure
└── NGHIEP_VU_HE_THONG.md                 # Đặc tả nghiệp vụ nhà hàng
```

---

## 5. BẢO MẬT & TOÀN VẸN DỮ LIỆU

1. **Xác thực & phân quyền:** Mật khẩu băm bằng `bcryptjs`, xác thực phiên bằng `JWT`, phân quyền vai trò tại giao diện và bảo vệ chuyển vai trò bằng mã PIN.
2. **Header bảo mật HTTP:** Thiết lập trực tiếp trong Express (`X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`).
3. **Nhật ký kiểm soát (`AuditLog`):** Lưu lại các thao tác nhạy cảm như hủy món khi đang nấu, chuyển/ghép bàn, báo hết món khẩn cấp.
4. **Bảo vệ biến môi trường:** Không đưa `.env` lên GitHub; cấu hình toàn bộ secret (`MONGODB_URI`, `JWT_SECRET`, ...) trong **Environment variables** của Microsoft Azure App Service.
