# SanVIP backend

Backend Node.js dùng MySQL thông qua `mysql2/promise`.

## Cấu trúc thư mục

```text
backend/
├── src/
│   ├── config/              # Biến môi trường và cấu hình mặc định
│   ├── database/            # Kết nối MySQL và định nghĩa schema
│   ├── features/
│   │   ├── auth/            # Đăng nhập, đăng ký, phiên, phân quyền và hồ sơ
│   │   ├── bookings/        # Lưu trữ và xử lý nghiệp vụ đặt sân, thanh toán
│   │   ├── chatbot/         # API trợ lý SanVIP (/api/chat)
│   │   ├── courts/          # Lưu trữ và xử lý nghiệp vụ quản lý sân
│   │   └── state/           # Đọc/ghi snapshot state và điều phối action
│   ├── routes/              # Định tuyến HTTP /api/*
│   ├── utils/               # Tiện ích đọc/trả JSON và lỗi HTTP
│   ├── app.js
│   └── server.js
└── test/                    # Unit test & integration test
```

## Cấu hình MySQL

Có thể sao chép `.env.example` thành `.env` trong thư mục `backend` và chỉnh theo máy. Các giá trị mặc định của MySQL như dưới đây.

```text
MYSQL_HOST=127.0.0.1
MYSQL_PORT=3306
MYSQL_USER=root
MYSQL_PASSWORD=
MYSQL_DATABASE=SanVIP
MYSQL_CONNECTION_LIMIT=10
```

Khi khởi động, backend chạy `CREATE DATABASE IF NOT EXISTS`, tạo các bảng cần thiết và cập nhật cấu trúc bảng `accounts`. Tài khoản MySQL cần đủ quyền cho các thao tác này và cho việc đọc, ghi dữ liệu khi ứng dụng chạy.

SanVIP có hai vai trò tài khoản là Khách hàng (`customer`) và Quản trị viên (`admin`). Khi khởi động, backend chuyển tài khoản Nhân viên quản lý sân cũ sang Khách hàng, giữ mã tài khoản, thông tin đăng nhập và trạng thái khóa.

Khách hàng đăng ký trên website, còn quản trị viên dùng tài khoản có sẵn. Quản trị viên khóa hoặc mở khóa tài khoản để quản lý quyền truy cập. Đơn và giao dịch vẫn được lưu khi tài khoản bị khóa.

## Các lệnh

Chạy trong thư mục `backend`.

```powershell
npm install
npm run dev
npm test
```

## Chatbot SanVIP

Trợ lý giải đáp về sân, lịch trống, giá và hướng dẫn thao tác. Website trả lời các câu hỏi phổ biến bằng dữ liệu sân hiện có. API `POST /api/chat` nhận câu hỏi và tối đa 10 tin nhắn trước đó để trả lời câu hỏi khác qua OpenAI nếu đã cấu hình. Khách gửi đơn từ trang đặt sân với tiền mặt hoặc QR mô phỏng.

Điền khóa lấy từ [OpenAI API Keys](https://platform.openai.com/api-keys) vào `backend/.env`. Có thể bỏ dòng `OPENAI_MODEL` để dùng mặc định `gpt-5.4-mini`.

```dotenv
OPENAI_API_KEY=your_api_key
OPENAI_MODEL=gpt-5.4-mini
```

Khởi động lại backend sau khi sửa `backend/.env`.

Các thao tác cập nhật dữ liệu nghiệp vụ được thực hiện trong transaction InnoDB.
