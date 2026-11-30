# Kế Hoạch & Hướng Dẫn Deploy Production (Phase 4 — v15)

Dự án đã được đóng gói sẵn cấu hình **Deploy-as-Code** cho cả **Cloud Miễn Phí (Render + Vercel)** lẫn **Self-Host VPS (Docker Compose)**, kèm bảo mật production (CORS allowlist, security headers, rate limiting, readiness probe `/api/ready`, và script backup PostgreSQL tự động).

---

## 1. Kiến Trúc Production

| Thành phần | Nền tảng khuyên dùng | File cấu hình sẵn |
| :--- | :--- | :--- |
| **Frontend (`frontend/`)** | **Vercel** | `frontend/vercel.json`, `frontend/.env.example` |
| **Backend (`backend/`)** | **Render** (Blueprint 1-click) | `render.yaml` |
| **Database** | **Render PostgreSQL** hoặc **Neon / Supabase** | `backend/prisma/migrations/` (`0001` → `0004`) |
| **Self-Host Full Stack** | **VPS Docker** | `docker-compose.yml`, `backend/Dockerfile`, `frontend/Dockerfile` |
| **Uptime Monitoring** | **UptimeRobot / BetterStack** | Ping `GET https://<backend-url>/api/ready` mỗi 5 phút |
| **Backup PostgreSQL** | Tự động cục bộ / Cron | `cd backend && npm run db:backup` (giữ 14 bản gần nhất) |

---

## 2. Phương Án A — Deploy Miễn Phí Lên Internet (Render + Vercel)

### Bước 1: Deploy Backend + PostgreSQL lên Render bằng Blueprint (`render.yaml`)
1. Vào https://dashboard.render.com → **New** → **Blueprint**.
2. Chọn repo GitHub `vietthinha86-cell/yokocho-autoparts` (Render tự đọc [render.yaml](../render.yaml)).
3. Điền các biến còn trống khi Render hỏi:
   - `CORS_ORIGIN`: URL Vercel của bạn (VD: `https://yokocho-autoparts.vercel.app`) — có thể điền tạm rồi cập nhật lại sau Bước 2.
   - `ADMIN_PASSWORD`: đặt mật khẩu mạnh cho trang `/admin`.
   - `GEMINI_API_KEY`: (tùy chọn) để bật AI Thợ Đêm Vision trên cloud.
   - `JWT_SECRET` & `PAYMENT_WEBHOOK_SECRET` được Render **tự sinh ngẫu nhiên an toàn**.
4. Render tự chạy `npx prisma migrate deploy && npm run db:seed` và kiểm tra `/api/ready`.
5. Kiểm tra live: mở `https://<backend-url>/api/ready` thấy `{"status":"ready","storageDriver":"postgresql"}`.

### Bước 2: Deploy Frontend lên Vercel
1. Vào https://vercel.com/new → Import repo `vietthinha86-cell/yokocho-autoparts`.
2. Chọn **Root Directory**: `frontend` (Vercel tự đọc `frontend/vercel.json`).
3. Thêm Environment Variables:
   - `NEXT_PUBLIC_API_URL=https://<backend-url>`
   - `NEXT_PUBLIC_SITE_URL=https://<ten-project>.vercel.app`
4. Bấm **Deploy**. Quay lại Render cập nhật `CORS_ORIGIN=https://<ten-project>.vercel.app` là xong!

---

## 3. Phương Án B — Self-Host Bằng Docker Compose (1 Lệnh)

Chạy toàn bộ **PostgreSQL 18 + Backend API + Next.js Frontend** trên bất kỳ máy chủ Linux/Windows nào có Docker:

```bash
export POSTGRES_PASSWORD="mat-khau-postgres-manh"
export JWT_SECRET="chuoi-bi-mat-toi-thieu-32-ky-tu"
export PAYMENT_WEBHOOK_SECRET="chuoi-bi-mat-webhook-vietqr"
export ADMIN_PASSWORD="mat-khau-admin-manh"
export CORS_ORIGIN="https://akariyokocho.vn"
export NEXT_PUBLIC_API_URL="https://api.akariyokocho.vn"
export NEXT_PUBLIC_SITE_URL="https://akariyokocho.vn"

docker compose up -d --build
```

---

## 4. Vận Hành, Backup & Monitoring

- **Backup PostgreSQL nhanh (tự xoay vòng 14 bản mới nhất vào `backend/backups/`):**
  ```powershell
  cd d:\yokocho-autoparts\backend
  npm run db:backup
  ```
- **Giám sát sống (Uptime Monitoring):**
  - Tạo HTTP monitor trên UptimeRobot/BetterStack trỏ vào `https://<backend-url>/api/ready` (trả `200` khi cả API lẫn PostgreSQL phản hồi tốt, trả `503` khi DB gián đoạn).
- **Bảo mật bắt buộc khi `NODE_ENV=production`:**
  - `JWT_SECRET` và `PAYMENT_WEBHOOK_SECRET` **bắt buộc** phải có giá trị (backend từ chối dùng fallback dev).
  - CORS chỉ chấp nhận các origin được khai báo trong `CORS_ORIGIN` (phân cách nhiều domain bằng dấu phẩy).
  - Rate limit tự động bảo vệ các endpoint đăng nhập/đăng ký (`/api/auth/login`, `/api/customer/*`) và tạo đơn/đặt lịch/đánh giá (`429 Too Many Requests`).
