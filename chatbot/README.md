# SanVIP Chatbot (Terminal)

Chatbot đặt sân mô phỏng bằng OpenAI Structured Outputs (kỹ thuật Slot Filling), chạy độc lập trong terminal và không lưu đơn vào database.

## Chạy bằng `uv` (khuyên dùng trên Windows)

```powershell
$env:OPENAI_API_KEY = "your_api_key"
uv run --python ">=3.10" --with openai --with pydantic --with tzdata python -u chatbot/chatbot.py
```

## Chạy bằng Python trực tiếp

```powershell
python -m pip install -U openai pydantic tzdata
$env:OPENAI_API_KEY = "your_api_key"
python chatbot/chatbot.py
```

*(Khi chạy `npm run dev` ở thư mục gốc và đã cấu hình `OPENAI_API_KEY` trong `backend/.env`, chatbot này sẽ tự động mở trong terminal tương tác.)*
