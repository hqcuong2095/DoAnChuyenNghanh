# SanVIP

Website đặt sân thể thao với frontend React/Vite, backend Node.js/MySQL và chatbot OpenAI.

## Yêu cầu

- Node.js 22.13 trở lên
- MySQL đang chạy, có thể dùng WampServer
- OpenAI API key nếu muốn chatbot dùng AI theo flow trong `chatbot.py`

## Cài đặt lần đầu

Mở PowerShell tại thư mục gốc project:

```powershell
cd D:\DoAnChuyenNghanh\Web
npm install
```

## Cấu hình MySQL

Nếu MySQL dùng cấu hình mặc định, chạy:

```powershell
$env:MYSQL_HOST = "127.0.0.1"
$env:MYSQL_PORT = "3306"
$env:MYSQL_USER = "root"
$env:MYSQL_PASSWORD = ""
$env:MYSQL_DATABASE = "SanVIP"
```

Nếu chưa có dữ liệu, mở `http://localhost/phpmyadmin` và import file [sanvip.sql](sanvip.sql).

Trước khi chạy `npm run dev`, hãy tự mở WampServer và bật MySQL. Script dev sẽ khởi chạy backend và frontend song song, sau đó tự mở frontend bằng Google Chrome.

## Cấu hình OpenAI cho chatbot

Tạo API key tại [OpenAI API Keys](https://platform.openai.com/api-keys), sau đó đặt key trong PowerShell. Không đặt key trong frontend và không commit key vào Git.

```powershell
$env:OPENAI_API_KEY = "your_api_key"
```

## Chạy project

Từ thư mục gốc project, sau khi đã bật MySQL trong WampServer, chạy hai lệnh sau. `npm install` sẽ cài dependency cho cả backend và frontend; `npm run dev` sẽ khởi động backend trước, chờ backend sẵn sàng, rồi mới chạy frontend và mở Google Chrome:

```powershell
cd D:\DoAnChuyenNghanh\Web
npm install
npm run dev
```

Sau khi chạy:

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:4000`
- Chatbot: nút **Trợ lý** ở góc phải website

Nhấn `Ctrl+C` để dừng cả frontend và backend.

Nếu cổng `4000` hoặc `5173` đang được sử dụng, hãy dừng các server cũ trước rồi chạy lại.

## Kiểm tra project

```powershell
npm run build
npm test
```

## Chạy chatbot Python độc lập

File [chatbot.py](chatbot.py) là bản standalone theo notebook, dùng slot-filling cho thông tin đặt sân:

```powershell
pip install -U openai pydantic
$env:OPENAI_API_KEY = "your_api_key"
python chatbot.py
```

Chatbot trên website gọi backend qua `POST /api/chat`. Nếu chưa đặt `OPENAI_API_KEY`, website sẽ dùng bản hỗ trợ cơ bản thay thế.
