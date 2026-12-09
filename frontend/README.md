# SanVIP frontend

```text
frontend/
├── public/                  # Ảnh tĩnh
├── src/
│   ├── assets/              # Ảnh sân và QR minh họa
│   ├── components/
│   │   ├── common/          # Modal, thẻ trạng thái, form dùng chung
│   │   └── layout/          # Thanh điều hướng, footer, thông báo
│   ├── features/
│   │   ├── auth/            # Đăng nhập, đăng ký
│   │   ├── fields/          # Tìm sân và chi tiết sân
│   │   ├── booking/         # Đặt sân, thanh toán, QR
│   │   ├── profile/         # Thông tin cá nhân
│   │   └── admin/           # Quản lý sân, tài khoản, báo cáo
│   ├── hooks/               # Hook dùng chung
│   ├── pages/               # Trang chủ và dashboard
│   ├── routes/              # Điều hướng ?page= và ProtectedRoute
│   ├── services/            # HTTP client kết nối backend
│   ├── store/               # State giao diện và bộ lọc trong trình duyệt
│   ├── utils/               # Định dạng và kiểm tra nghiệp vụ
│   ├── App.jsx
│   └── main.jsx
├── .env                     # VITE_API_URL=/api
└── package.json
```

Xem [Cách khởi chạy](../README.md#cách-khởi-chạy) để chạy backend và frontend bằng hai terminal. Trong thư mục `frontend`, chạy `npm install` ở lần đầu, rồi `npm run dev`; mở địa chỉ Vite hiển thị (thường là `http://localhost:5173`). Chạy `npm run build` để kiểm tra bản đóng gói.

Ứng dụng hiện dùng điều hướng bằng tham số `?page=` trong `routes/`; chưa dùng React Router. Đăng nhập và các thao tác tài khoản/đặt sân dùng backend Node.js qua `services/api.js`. Cookie phiên do backend cấp; dữ liệu nghiệp vụ chỉ được lưu ở MySQL thông qua backend. Backend phải chạy để đăng nhập hoặc lưu thay đổi. Thanh toán trực tuyến vẫn là mô phỏng.

Dữ liệu từ backend được làm mới khi mở hoặc quay lại tab, khi tab khác gửi thông báo thay đổi và định kỳ mỗi 15 giây. Phản hồi cũ hơn phiên bản đang hiển thị sẽ được bỏ qua.
