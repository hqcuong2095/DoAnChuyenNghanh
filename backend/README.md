# SanVIP backend

Backend Node.js dùng MySQL thông qua `mysql2/promise`.

## Cấu hình MySQL

Mặc định backend dùng:

```text
MYSQL_HOST=127.0.0.1
MYSQL_PORT=3306
MYSQL_USER=root
MYSQL_PASSWORD=
MYSQL_DATABASE=SanVIP
MYSQL_CONNECTION_LIMIT=10
```

Có thể đặt các biến trên trong PowerShell trước khi chạy `npm run dev`. Tài khoản MySQL cần có quyền tạo database; nếu database đã được tạo sẵn thì chỉ cần có quyền tạo bảng và ghi dữ liệu.

## Các lệnh

```powershell
npm install
npm run dev
npm test
```

## Chatbot SanVIP

API `POST /api/chat` dùng OpenAI Responses API với Structured Outputs để thu thập lần lượt các thông tin `sport`, `court`, `date`, `time`, `duration` và `payment_method`, theo flow trong file `chatbot.py`.

Trước khi chạy backend, đặt:

```powershell
$env:OPENAI_API_KEY = "your_api_key"
```

Backend chỉ tạo và đọc dữ liệu từ các bảng MySQL `accounts`, `courts`, `bookings`, `transactions`, `sessions` và `metadata`. Các thao tác cập nhật state được thực hiện trong transaction InnoDB.
