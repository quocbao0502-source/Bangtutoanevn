# EVNSPC Hotline Estimate & EVN PoleInspector

Dự án gồm 2 thành phần:
- **EVNSPC Hotline Estimate** ([index.html](index.html)): Ứng dụng dự toán Hotline & hệ số điều chỉnh (PWA, deploy trực tiếp lên Vercel qua `npm run build`).
- **EVN PoleInspector** ([pole-inspector.html](pole-inspector.html) & `src/`): Ứng dụng React quản lý trụ điện, lộ trình bảo trì và phân tích ảnh AI qua Express/Netlify Function.

## Chạy trên Windows

Yêu cầu Node.js 22.12 trở lên. Tại thư mục dự án:

~~~powershell
npm.cmd install
npm.cmd run dev
~~~

- Trang Hotline Estimate: mở trực tiếp `index.html` hoặc chạy `npm.cmd run build` rồi phục vụ thư mục `dist/`.
- Trang PoleInspector (dev): `http://localhost:3000/pole-inspector.html`.
- Xem khung điện thoại trên máy tính: `http://localhost:3000/dien-thoai.html` (360, 390, 430, 768 px).

## Kiểm tra & Đóng gói

~~~powershell
npm.cmd run lint
npm.cmd test
npm.cmd run build:all
npm.cmd start
~~~

- `dist/`: bản phát hành Hotline Estimate (copy từ `index.html`, `evn-logo.svg`, `manifest.json`, `sw.js`, `dien-thoai.html`).
- `dist-pole/`: bản build Vite của ứng dụng React EVN PoleInspector.
- `npm.cmd run build:all` chạy lần lượt `build` và `build:pole`. Giữ cả hai thư mục khi triển khai Express.
- `npm.cmd start` phục vụ Hotline tại `/`, PoleInspector tại `/pole-inspector.html` và hai API `/api/analyze-pole`, `/api/health`.
- Hotline giữ cấu hình đã lưu khi cập nhật. Nếu cần dùng định mức mặc định mới, hãy xuất tệp sao lưu trước khi khôi phục mặc định.

## Cấu hình AI (tùy chọn)

Tạo tệp `.env.local` với biến `GEMINI_API_KEY` (và tùy chọn `GEMINI_MODEL`) rồi khởi động lại máy chủ. Khóa chỉ đọc ở máy chủ (`server.ts` hoặc `netlify/functions/api.ts`), không nhúng vào HTML.

API nhận JPG, PNG, WebP tối đa 10 MB. Khi chưa cấu hình khóa, các chức năng quản lý và dự toán vẫn hoạt động bình thường; API phân tích trả mã lỗi 503.

## Cách tính và dữ liệu

- Dữ liệu ban đầu của PoleInspector là **8 trụ mẫu**, cần thay bằng dữ liệu hiện trường đã xác minh.
- Quãng đường là Haversine giữa tọa độ, tối ưu gần đúng bằng nearest-neighbor và 2-opt.
- Báo cáo cộng dự toán **từng trụ**, giữ hệ số đồng thời ở cấp trụ, không giảm lần thứ hai cho toàn tuyến.
- Khoảng cách 0 km tính vận chuyển bằng 0; không chọn công tác thì dự toán bằng 0.
- Dữ liệu lưu bằng `localStorage` của từng trình duyệt.
