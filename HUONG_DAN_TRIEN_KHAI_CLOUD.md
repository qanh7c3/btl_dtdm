# HƯỚNG DẪN TRIỂN KHAI HỆ THỐNG QUẢN LÝ NHÀ HÀNG LÊN MICROSOFT AZURE

Tài liệu này hướng dẫn từng bước đưa toàn bộ hệ thống **Cloud Restaurant RMS** (Frontend React + Backend Express + Socket.IO + MongoDB) lên **Microsoft Azure** theo đúng mô hình chuẩn của học phần Điện toán đám mây (**GitHub → Azure App Service + Cloud Database trên Azure**).

> **Mẹo làm báo cáo Chương 3:** Trong lúc thao tác theo từng bước bên dưới, hãy chụp lại màn hình ở các bước có đánh dấu **[Chụp hình]** (nhớ che mật khẩu/secret) để đưa trực tiếp vào báo cáo.

---

## BƯỚC 1: ĐẨY MÃ NGUỒN LÊN GITHUB

1. Tạo một repository mới trên **GitHub** (hoặc dùng repo hiện có của nhóm).
2. Kiểm tra file `.gitignore` đảm bảo **không đẩy** `node_modules/`, `frontend/dist/`, `backend/.env` và `frontend/.env` lên GitHub.
3. Đẩy mã nguồn sạch lên nhánh `main`:
   ```bash
   git add .
   git commit -m "chore: configure unified deployment for Microsoft Azure App Service"
   git push origin main
   ```
4. **[Chụp hình]** Giao diện repository GitHub sau khi đã đẩy đầy đủ thư mục `backend/`, `frontend/`, `package.json`.

---

## BƯỚC 2: KHỞI TẠO CƠ SỞ DỮ LIỆU ĐÁM MÂY TRÊN AZURE

Hệ thống sử dụng Mongoose 8 (MongoDB) và có 16 truy vấn sắp xếp (`.sort(...)`). Bạn chọn **1 trong 2 phương án** dưới đây:

### Phương án 1 (Khuyên dùng – 100% trên Azure Portal): Azure Cosmos DB for MongoDB (vCore – Free Tier)
1. Đăng nhập **Azure Portal** (`https://portal.azure.com`).
2. Vào **Create a resource** → tìm **Azure Cosmos DB** → chọn **Azure Cosmos DB for MongoDB**.
3. Tại mục chọn kiến trúc, **BẮT BUỘC chọn `vCore cluster`** *(KHÔNG chọn RU API — Request Units, vì bản RU API giới hạn index mặc định và có thể gây lỗi với các truy vấn `.sort(...)` trong Backend)*.
4. Điền thông tin cơ bản:
   - **Resource Group:** tạo mới, ví dụ `rg-cloud-restaurant` *(dùng chung với App Service ở Bước 3)*.
   - **Cluster name:** ví dụ `restaurant-cosmos-mongo`.
   - **Location / Region:** chọn `Southeast Asia` (Singapore) cho độ trễ thấp từ Việt Nam.
   - **Cluster tier:** chọn **Free tier (M25 - Free forever)**.
   - **Admin username / Password:** tự tạo và lưu lại cẩn thận.
5. Ở mục **Networking**, bật **Allow public access from Azure services and resources within Azure to this cloud service** và bấm **Add current client IP address** (để máy tính cá nhân và MongoDB Compass truy cập được).
6. Bấm **Review + create** → **Create** và chờ Azure khởi tạo xong.
7. Vào tài nguyên vừa tạo → mục **Connection strings** → sao chép chuỗi kết nối (dạng `mongodb+srv://...`), thay mật khẩu và thêm tên database `restaurant_db` trước dấu `?`.
8. **[Chụp hình]** Màn hình tạo vCore Cluster và trang tổng quan tài nguyên trên Azure Portal.

### Phương án 2 (Dự phòng miễn phí hoàn toàn): MongoDB Atlas trên hạ tầng Microsoft Azure
Dùng phương án này nếu gói Azure for Students / Free Account của bạn không hỗ trợ tạo vCore Free Tier:
1. Truy cập `https://www.mongodb.com/cloud/atlas` → tạo Cluster **M0 Free**.
2. Tại mục **Provider & Region**, chọn **Azure** và khu vực **Singapore (`southeastasia`)**.
3. Tạo **Database User** (ví dụ `restaurant_admin`) và lưu lại mật khẩu.
4. Vào **Network Access** → **Add IP Address** → chọn `Allow Access from Anywhere` (`0.0.0.0/0`) để Azure App Service kết nối được.
5. Bấm **Connect** → **Drivers** → sao chép `MONGODB_URI`, thay `<password>` và thêm tên database `restaurant_db` trước dấu `?`.
6. **[Chụp hình]** Trang tổng quan Cluster MongoDB Atlas (hiển thị Cloud Provider: **Azure**).

### Quản trị trực quan bằng MongoDB Compass & nạp dữ liệu mẫu
*(MongoDB Compass đóng vai trò tương tự MySQL Workbench.)*
1. Mở **MongoDB Compass**, dán chuỗi `MONGODB_URI` ở trên vào ô kết nối → bấm **Connect**.
2. Tại máy local, cập nhật `MONGODB_URI` trong `backend/.env` rồi chạy lệnh nạp dữ liệu mẫu:
   ```bash
   npm run seed
   ```
3. Làm mới lại **MongoDB Compass** để xác nhận database `restaurant_db` đã có đủ **13 collections** (`users`, `tables`, `reservations`, `waitlists`, `categories`, `menuitems`, `orders`, `invoices`, `shifts`, `inventories`, `inventoryimports`, `utilities`, `auditlogs`).
4. **[Chụp hình]** Giao diện **MongoDB Compass** đang kết nối tới Cloud DB và hiển thị danh sách collections.

---

## BƯỚC 3: TẠO VÀ TRIỂN KHAI MICROSOFT AZURE APP SERVICE

Toàn bộ **Frontend (React/Vite)**, **Backend (Express REST API)** và **Socket.IO** được đóng gói và chạy hợp nhất trên **1 Azure App Service duy nhất**.

1. Trên **Azure Portal**, vào **App Services** → bấm **Create** → chọn **Web App**.
2. **[Chụp hình]** Trang nhập thông tin **Basics**:
   - **Resource Group:** chọn lại `rg-cloud-restaurant` (cùng nhóm với Database).
   - **Name:** đặt tên duy nhất, ví dụ `cloud-restaurant-rms` → tên miền mặc định sẽ là `https://cloud-restaurant-rms.azurewebsites.net`.
   - **Publish:** `Code`.
   - **Runtime stack:** `Node 20 LTS`.
   - **Operating System:** `Linux`.
   - **Region:** `Southeast Asia`.
   - **Pricing plan:** `Free F1` (hoặc `Basic B1` nếu cần hiệu năng ổn định hơn và không bị sleep).
3. Chuyển sang tab **Deployment** (hoặc vào mục **Deployment Center** sau khi tạo xong):
   - Bật **Continuous deployment**: `Enable`.
   - **Source:** `GitHub` → đăng nhập GitHub và chọn Repository, Branch `main`.
   - **[Chụp hình]** Màn hình liên kết GitHub trong Deployment Center.
4. Bấm **Review + create** → **Create**. Chờ khoảng 2–5 phút để Azure khởi tạo App Service.
5. Vào App Service vừa tạo → mục **Settings → Environment variables**:
   Thêm các biến môi trường sau rồi bấm **Apply / Save**:
   | Tên biến | Giá trị |
   | :--- | :--- |
   | `MONGODB_URI` | Chuỗi kết nối Cloud DB đã lấy ở Bước 2 |
   | `JWT_SECRET` | Chuỗi bí mật bất kỳ (ví dụ: `azure_rms_secret_key_2026`) |
   | `VIETQR_BANK_ID` | Mã ngân hàng VietQR (tùy chọn, ví dụ: `MB`) |
   | `VIETQR_ACCOUNT_NO` | Số tài khoản nhận thanh toán (tùy chọn) |
   | `VIETQR_ACCOUNT_NAME` | Tên chủ tài khoản không dấu (tùy chọn) |
   | `CLOUDINARY_CLOUD_NAME` | *(Tùy chọn nếu dùng upload ảnh Cloudinary)* |
   | `CLOUDINARY_API_KEY` | *(Tùy chọn)* |
   | `CLOUDINARY_API_SECRET` | *(Tùy chọn)* |
   - *(Lưu ý: KHÔNG cần đặt `PORT`, Azure tự cấp; KHÔNG cần đặt `VITE_API_URL` hay `VITE_SOCKET_URL` vì ứng dụng chạy cùng origin).*
   - **[Chụp hình]** Trang cấu hình Environment variables (che giá trị nhạy cảm của `MONGODB_URI` và `JWT_SECRET`).
6. Vào mục **Settings → Configuration → General settings**:
   - **Startup Command:** `npm start`
   - **Web sockets:** chuyển sang **`On`** *(quan trọng để Socket.IO hoạt động tối ưu)*.
   - Bấm **Save** để App Service khởi động lại.
7. Chờ quá trình build & deploy từ GitHub hoàn tất (theo dõi tại **Deployment Center → Logs**).
   - Lưu ý: Azure Oryx sẽ chạy lệnh `npm run build` từ `package.json` gốc (cài package cho `backend` và `frontend`, sau đó build ra `frontend/dist`), rồi chạy `npm start` (`node backend/src/server.js`).

---

## BƯỚC 4: KIỂM TRA VÀ KIỂM THỬ SAU TRIỂN KHAI

1. Vào trang **Overview** của App Service, sao chép **Default domain** có dạng:
   `https://<ten-app>.azurewebsites.net`
   - **[Chụp hình]** Trang Overview hiển thị Default domain và trạng thái `Running`.
2. Kiểm tra API hoạt động bằng cách mở đường dẫn:
   `https://<ten-app>.azurewebsites.net/api/health`
   - Kết quả phải trả về JSON chứa `"status": "online"`.
   - **[Chụp hình]** Kết quả JSON `/api/health`.
3. Mở trang chủ `https://<ten-app>.azurewebsites.net` và kiểm thử **dữ liệu thật trên Cloud DB**:
   - Đăng nhập bằng tài khoản chủ nhà hàng mặc định: **`qanh4`** / mật khẩu **`2006`** *(tài khoản `owner` chuyển nhanh cả 6 phân hệ mà không vướng hộp thoại nhập PIN)*.
   - Kiểm thử các luồng chính:
     1. **Lễ tân:** Tạo 1 lượt đặt bàn mới → nhấn **F5** (hoặc kiểm tra **MongoDB Compass**) xác nhận bản ghi đã lưu thật trên Cloud.
     2. **Phục vụ:** Mở bàn, gọi món → chuyển bàn/tạm tính.
     3. **Đầu bếp/Bar (KDS):** Kiểm tra đơn hiện lên thời gian thực (qua Socket.IO), chuyển trạng thái món, xem công thức SOP.
     4. **Thu ngân:** Xuất phiếu tạm tính, sinh mã VietQR, thanh toán hóa đơn.
     5. **Quản lý:** Xem doanh thu, bảng giá Cost, tồn kho và Audit Log.
     6. **Quản lý tài khoản:** Xem danh sách tài khoản nhân viên.
   - **[Chụp hình]** Giao diện các màn hình chính sau khi triển khai thành công trên tên miền `.azurewebsites.net`.

---

## XỬ LÝ NHANH CÁC LỖI THƯỜNG GẶP TRÊN AZURE

- **Lỗi `Application Error` (502/503):** Vào **Monitoring → Log stream** kiểm tra xem `MONGODB_URI` đã đúng chưa hoặc `npm start` đã được điền trong **Startup Command** chưa.
- **Lỗi kết nối Database (`MongoServerSelectionError`):** Kiểm tra lại **Networking / Firewall** của Azure Cosmos DB hoặc **Network Access** của MongoDB Atlas đã cho phép IP Azure / `0.0.0.0/0` chưa.
- **Lần truy cập đầu tiên hơi chậm (với gói Free F1):** Gói miễn phí của Azure App Service sẽ tạm nghỉ sau một khoảng thời gian không có traffic; nên mở sẵn link web 2–3 phút trước khi demo bảo vệ.
