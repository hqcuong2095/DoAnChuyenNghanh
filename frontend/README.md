# SanVIP frontend

```text
frontend/
├── public/                  # Ảnh tĩnh
├── src/
│   ├── assets/              # Ảnh sân thể thao
│   ├── components/
│   │   ├── common/          # Modal, thẻ trạng thái, icon, form dùng chung
│   │   └── layout/          # AppLayout (PublicShell, AppShell, footer)
│   ├── features/
│   │   ├── admin/           # Quản lý sân, tài khoản, báo cáo
│   │   ├── auth/            # Đăng nhập, đăng ký (AuthModal)
│   │   ├── bookings/        # Đặt sân, danh sách đơn, QR mô phỏng
│   │   ├── chatbot/         # Trợ lý tìm và đặt sân
│   │   ├── courts/          # Tìm sân, chi tiết sân và ảnh sân
│   │   └── profile/         # Thông tin cá nhân
│   ├── hooks/               # Hook dùng chung
│   ├── pages/               # Trang chủ và dashboard
│   ├── routes/              # Điều hướng ?page= và ProtectedRoute
│   ├── services/            # HTTP client kết nối backend
│   ├── store/               # State giao diện và bộ lọc trong trình duyệt
│   ├── utils/               # Định dạng và kiểm tra nghiệp vụ
│   ├── App.jsx
│   ├── main.jsx
│   └── styles.css
├── .env                     # VITE_API_URL=/api
└── package.json
```

Xem [Cách khởi chạy](../README.md#cách-khởi-chạy) để mở cả frontend và backend bằng một lệnh. Nếu backend đã chạy ở cổng `4000`, dùng `npm run dev:frontend` trong thư mục `frontend` để chỉ mở Vite. Vite chuyển các yêu cầu `/api` đến backend. Chạy `npm run build` để kiểm tra bản đóng gói.

Ứng dụng hiện dùng điều hướng bằng tham số `?page=` trong `routes/`; chưa dùng React Router. Đăng nhập và các thao tác tài khoản/đặt sân dùng backend Node.js qua `services/api.js`. Cookie phiên do backend cấp; dữ liệu nghiệp vụ chỉ được lưu ở MySQL thông qua backend. Backend phải chạy để đăng nhập hoặc lưu thay đổi. Thanh toán trực tuyến vẫn là mô phỏng.

Dữ liệu từ backend được làm mới khi mở hoặc quay lại tab, khi tab khác gửi thông báo thay đổi và định kỳ mỗi 15 giây. Phản hồi cũ hơn phiên bản đang hiển thị sẽ được bỏ qua.
