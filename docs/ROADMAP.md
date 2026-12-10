# Lộ Trình Phát Triển Dự Án (Frontend / Backend / Deploy)

Dự án được chia thành **4 Phase** rõ ràng để bạn có thể phát triển cuốn chiếu, ngày nào cũng có tính năng hoặc cải tiến mới đẩy lên GitHub.

---

## Phase 1 — Khung Giao Diện Ma Mị Phố Đèn Đỏ & API Cốt Lõi (Đã Khởi Tạo)

### Frontend (`frontend/`)
- [x] Thiết kế hệ thống màu Obsidian + Crimson Lantern + Amber Fog (`globals.css`)
- [x] Hero Phố Đèn Đỏ Đêm Mưa (`HeroAlley.tsx`) + Lồng đèn SVG chuyển động (`ChochinLantern.tsx`)
- [x] Bộ lọc tương thích theo Hãng xe / Mã OEM / Chân bóng (`FitmentBar.tsx`)
- [x] Trình mô phỏng tia sáng 3000K / 4300K / 6000K trong mưa đêm (`RainBeamSimulator.tsx`)
- [x] Kệ hàng & Modal bảng thông số kỹ thuật Nhật (`ProductCard.tsx`, `ProductModal.tsx`)
- [x] Giỏ hàng Drawer + Checkout form + Tra cứu mã đơn (`CartDrawer.tsx`, `OrderLookup.tsx`)

### Backend (`backend/`)
- [x] Express 5 REST API TypeScript chạy native trên Node.js 24
- [x] Endpoints: `GET /api/health`, `GET /api/fitments`, `GET /api/products`, `GET /api/products/:slug`, `POST /api/orders`, `GET /api/orders/:orderCode`
- [x] Validation đơn hàng, tính freeship từ 3.000.000₫, lưu đơn ra JSON runtime store
- [x] Automated API test suite (`node --test`)

### Git & CI/CD
- [x] GitHub Actions CI (`.github/workflows/ci.yml`) tự chạy typecheck, backend tests, frontend build
- [x] Script đẩy update hằng ngày (`scripts/daily-push.ps1`) + `CHANGELOG.md`

---

## Phase 2 — Cơ Sở Dữ Liệu Thật & Trang Chi Tiết / Quản Trị (Tuần 1–2)

### Backend
- [x] Chuyển lưu trữ trực tiếp sang **PostgreSQL 18** cục bộ (database `yokocho_autoparts`, Prisma migrations `0001_init` → `0003_customers`, `PrismaRepository`, `seed.ts` & lệnh `npm run db:setup`)
- [x] Thiết kế bảng: `Product`, `VehicleFitment`, `VehicleBuildCombo`, `Order`, `OrderItem`, `AdminUser`, `DailyInventoryLog`
- [x] Thêm API CRUD sản phẩm & cập nhật trạng thái đơn cho Admin (`PATCH /api/admin/orders/:orderCode/status`)
- [x] Xác thực Admin bằng JWT + bcrypt (`POST /api/auth/login`)
- [x] Ký URL upload ảnh/video phụ tùng (`POST /api/admin/media/sign` cho Cloudinary / Cloudflare R2 / Sandbox)

### Frontend
- [x] Trang chi tiết sản phẩm chuyên sâu `/san-pham/[slug]` (SEO metadata, OpenGraph, mô phỏng tia sáng đêm mưa & thông số Nhật)
- [x] Trang Admin Dashboard `/admin` & `/admin/login` (giao diện tối đồng bộ phố đèn đỏ: quản lý tồn kho, duyệt đơn, cập nhật giá, nhật ký kho)
- [x] Lưu giỏ hàng bền vững trên `localStorage` để reload trang không mất giỏ
- [x] Bộ lọc nâng cao theo khoảng giá, nhiệt màu Kelvin, tình trạng kho (`Sẵn kho` / `Đặt Nhật`)

---

## Phase 3 — Thanh Toán, Tìm Kiếm Thông Minh & Tương Tác Khách Hàng (Tuần 3–4)

### Backend
- [x] Tích hợp Webhook thanh toán chuyển khoản QR (`POST /api/payments/webhook` xác thực HMAC-SHA256) tự xác nhận đã thanh toán
- [x] Gửi thông báo đơn hàng mới & thanh toán về Telegram Bot / Notification log (`NotificationDispatcher`)
- [x] Full-text search tiếng Việt không dấu & đồng nghĩa kỹ thuật (`normalizeViText` + `matchesSmartProductQuery`) cho mã OEM, dòng xe & tên phụ tùng
- [x] Hệ thống đánh giá & ảnh lắp đặt thực tế từ khách hàng (kèm kiểm duyệt tại `/admin` & tự xác thực mã đơn)
- [x] Hệ thống Tài Khoản & Đăng Nhập Khách Hàng (`CustomerUser`, JWT `kind: "customer"`, `/api/customer/*` cho đăng ký/đăng nhập SĐT & Email, hồ sơ, Gara xe & lịch sử đơn theo tài khoản/SĐT)

### Frontend
- [x] Hiển thị mã VietQR động ngay màn hình đặt hàng thành công
- [x] Trang "Xe Đã Lên Đèn" (Gallery cấu hình combo thực tế cho Civic, Bán tải Custom, Mazda 3...)
- [x] Chatbot `AI Thợ Đêm` Multi-Provider AI Thực Tế (Gemini Vision / OpenAI-Groq-OpenRouter / Local Ollama `qwen2.5:3b` + `qwen2.5vl:3b` + Fallback) kèm Tab cấu hình & test AI trong `/admin` (`AkariAiDrawer`, `/api/ai/status`, `/api/admin/ai-config`)
- [x] Tối ưu `next/image` (AVIF/WebP), dynamic `sitemap.xml`, `robots.txt`, JSON-LD `Product`/`AggregateRating` & OpenGraph SEO + ổn định AI Ollama warmup
- [x] Cổng thành viên (`/dang-nhap` & `/tai-khoan` gồm Lịch Sử Đơn Hàng, Lịch Lắp Đặt, Gara Xe Của Tôi, Hồ Sơ & tự điền checkout/review mà vẫn giữ Guest Checkout song song)
- [x] **Phase 3.5 — Bán Hàng Thực Chiến:** Mã Giảm Giá / Voucher (`Voucher` PostgreSQL + áp mã 1 chạm trong Giỏ hàng + trừ tiền thực tế trên Server & VietQR + CRUD tại `/admin`) và Đặt Lịch Lắp Đặt Tại Xưởng (`InstallationBooking`, kiểm tra khoang trống thời gian thực tối đa 2 xe/khung giờ, ca 19:00 test đèn đêm, quản lý tại `/tai-khoan` & `/admin`)
- [x] **Phase 3.6 — Admin Pro & Vận Hành:** Tab Báo Cáo & Biểu Đồ doanh thu/danh mục/top phụ tùng (`GET /api/admin/analytics`), Xuất Excel `.CSV` chuẩn UTF-8 BOM (`GET /api/admin/orders/export.csv`), Upload ảnh phụ tùng trực tiếp từ máy (`POST /api/admin/media/upload`), và Hóa Đơn + Phiếu Bảo Hành Điện Tử in PDF (`InvoiceWarrantyModal`) tại `/admin` & `/tai-khoan`
- [x] **Phase 3.7 — Bộ Phối Cấu Hình Xe Đêm (`/build-xe`):** Bảng `SavedBuild` (`0005_saved_builds`), sơ đồ xe JDM SVG đổi tia sáng trực tiếp theo nhiệt màu Kelvin 4 khe, kiểm tra giắc zin + tải điện 12V + quang thông Lumen, tự phối 1 chạm theo gu chạy đêm, giảm giá Combo 5%–10%, thêm cả bộ vào Giỏ hàng và lưu/chia sẻ link cấu hình `BLD-XXXXXX` (`/api/builds/*`)
- [x] **Phase 3.8 — Cổng Bảo Hành Điện Tử 1-Đổi-1 (`/bao-hanh`):** Bảng `WarrantyClaim` (`0006_warranty_claims`), tra cứu công khai theo SĐT / mã đơn `YKC-...` / mã phiếu `WR-...`, tự tính số ngày bảo hành còn lại + in lại Phiếu Bảo Hành PDF, gửi yêu cầu đổi 1-1 / canh Laser kèm ảnh nén & xác thực SĐT, và tab **Bảo Hành** phản hồi kỹ thuật viên trong `/admin`
- [x] **Phase 3.9 — Hạng Thành Viên VIP, Wishlist & Báo Hàng Về (`0007_loyalty_wishlist_restock`):** Tự động tính hạng **Tân Binh → Thợ Đêm → Hắc Đạo JDM**, đổi điểm Akari (1đ/50K) lấy mã Voucher cá nhân dùng thật (`VIP100/250/550-XXXX`), nút thả tim **Wishlist** đồng bộ trình duyệt & tài khoản, và đăng ký **Báo Khi Hàng Về** cho phụ tùng Đặt Nhật / Sắp Hết quản lý tại tab **Chờ Hàng** trong `/admin`
- [x] **Phase 3.10 — Cẩm Nang Kỹ Thuật SEO (`/cam-nang`) + PWA Cài App & Âm Thanh Mưa Đêm:** 4 bài viết kỹ thuật độ đèn & đăng kiểm 2026 có bảng so sánh, FAQ, JSON-LD `Article`, thẻ sản phẩm mua ngay vào giỏ & tự động cập nhật `sitemap.xml`; đồng thời tích hợp chuẩn PWA (`manifest.ts`, icon 192px/512px/SVG, `/sw.js`, `/offline`) cùng thanh `YokochoAmbientDock` tổng hợp tiếng Mưa Đêm Tokyo bằng Web Audio API & nút cài App 1 chạm

---

## Phase 4 — Triển Khai Production, Monitoring & Vận Hành (Tuần 5+)

### Deploy, Bảo Mật & Vận Hành (Đã Đóng Gói Sẵn Production)
- [x] Bảo mật Production Backend (`middleware/security.ts`): CORS allowlist theo `CORS_ORIGIN`, Security Headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `HSTS`, `X-Request-Id`), Sliding-Window Rate Limiter chống spam/brute-force (`429`), Graceful Shutdown (`SIGTERM`/`SIGINT`) và Readiness Probe `GET /api/ready` đo độ trễ DB
- [x] Đóng gói Deploy-as-Code 1-click: `render.yaml` (Render Blueprint + PostgreSQL), `frontend/vercel.json` + `frontend/.env.example`, full-stack Docker (`backend/Dockerfile`, `frontend/Dockerfile`, `docker-compose.yml`, `.dockerignore`)
- [x] Tự động Backup PostgreSQL đa nền tảng (`npm run db:backup` trong `backend/scripts/backup-db.ts`, xoay vòng giữ 14 snapshot mới nhất) & kiểm tra `prisma validate` trên GitHub Actions CI
- [ ] Bấm kích hoạt Deploy live trên tài khoản **Vercel** (Frontend) + **Render** (Backend + PostgreSQL) & gắn Custom Domain / UptimeRobot khi sẵn sàng lên mạng công khai

