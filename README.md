# SanVIP

Website tìm sân thể thao, xem lịch trống và đặt sân (React + Vite, Node.js, MySQL, OpenAI).

## Yêu cầu

- Node.js `>= 22.13`
- MySQL (hoặc WampServer trên Windows)
- `OPENAI_API_KEY` (tùy chọn, dùng cho tính năng AI của trợ lý)

## Các bước chạy web

1. **Bật MySQL & nhập dữ liệu mẫu**  
   Mở **WampServer** (hoặc MySQL), vào **phpMyAdmin** và nhập [database/sanvip.sql](database/sanvip.sql) để tạo database `SanVIP`, 17 sân mẫu và tài khoản admin (`admin` / `admin`).

2. **Cài thư viện**  
   ```powershell
   npm install
   ```

3. **Cấu hình `backend/.env`**  
   Tạo từ mẫu (nếu chưa có) rồi kiểm tra thông số MySQL và điền `OPENAI_API_KEY`:
   ```powershell
   if (-not (Test-Path 'backend/.env')) { Copy-Item 'backend/.env.example' 'backend/.env' }
   ```
   ```dotenv
   MYSQL_HOST=127.0.0.1
   MYSQL_PORT=3306
   MYSQL_USER=root
   MYSQL_PASSWORD=
   MYSQL_DATABASE=SanVIP
   PORT=4000
   OPENAI_API_KEY=your_api_key
   ```

4. **Khởi chạy**  
   ```powershell
   npm run dev
   ```
   *(Trong PowerShell, nếu bị chặn script thì dùng `npm.cmd install` và `npm.cmd run dev`.)*
   - Web: [http://localhost:5173](http://localhost:5173)
   - API kiểm tra: [http://localhost:4000/api/health](http://localhost:4000/api/health)
   - Dừng web: `Ctrl+C`

## Chatbot & kiểm tra

- **Trên web:** Mở nút **Trợ lý** (góc phải dưới) để hỏi giá, lịch trống hoặc hướng dẫn đặt sân.
- **Trên terminal (tùy chọn):** Khi có `OPENAI_API_KEY`, `npm run dev` tự mở [chatbot/chatbot.py](chatbot/chatbot.py) (gõ `thoát` để đóng); hoặc chạy riêng bằng:
  ```powershell
  uv run --python ">=3.10" --with openai --with pydantic --with tzdata python -u chatbot/chatbot.py
  ```
- **Kiểm tra build & test:**
  ```powershell
  npm run build
  npm test
  ```

Xem thêm [backend/README.md](backend/README.md), [frontend/README.md](frontend/README.md) và [chatbot/README.md](chatbot/README.md).
