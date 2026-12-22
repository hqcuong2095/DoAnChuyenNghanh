import { config } from '../../config/index.js';
import { readJson, sendJson } from '../../utils/http.js';

const MAX_HISTORY = 10;
const MAX_MESSAGE_LENGTH = 1000;
const BOOKING_GUIDE = 'Mở Tìm sân, chọn loại sân, ngày và giờ chơi. Hãy đăng nhập, chọn một khung giờ còn trống, điền thông tin liên hệ và gửi đơn để quản trị viên xác nhận.';
const GENERAL_GUIDE = 'Bạn có thể hỏi về giá, địa chỉ, lịch trống hoặc cách đặt sân. Hãy mở Tìm sân để xem thông tin cập nhật.';
const INSTRUCTIONS = 'Bạn là trợ lý tư vấn SanVIP. Trả lời ngắn bằng tiếng Việt về cách tìm sân, đặt sân, xem đơn và thanh toán. Khách hàng chọn tiền mặt tại sân hoặc QR mô phỏng. Khách hàng có thể hủy đơn chờ xác nhận hoặc đã xác nhận trước giờ chơi ít nhất 2 giờ. Chỉ hướng dẫn thao tác trên website. Không thu thập thông tin đặt sân, không tạo bản nháp, không xác nhận đã tạo đơn hoặc thanh toán. Khi thiếu dữ liệu về sân, giá hay khung giờ, hướng dẫn khách kiểm tra trang Tìm sân.';

const boundedText = value => typeof value === 'string' ? value.trim().slice(0, MAX_MESSAGE_LENGTH) : '';

function normalizeHistory(history) {
  if (!Array.isArray(history)) return [];
  return history.slice(-MAX_HISTORY)
    .filter(item => item?.role === 'user' || item?.role === 'assistant')
    .map(({ role, content }) => ({ role, content: boundedText(content) }))
    .filter(item => item.content);
}

async function getAdvice(message, history) {
  const { apiKey, model } = config.openai;
  if (!apiKey) return GENERAL_GUIDE;
  const response = await fetch('https://api.openai.com/v1/responses', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + apiKey },
    signal: AbortSignal.timeout(15_000),
    body: JSON.stringify({
      model,
      store: false,
      input: [{ role: 'system', content: INSTRUCTIONS }, ...history, { role: 'user', content: message }]
    })
  });
  if (!response.ok) {
    await response.body?.cancel();
    return GENERAL_GUIDE;
  }
  const body = await response.json();
  if (body?.status !== 'completed' || !Array.isArray(body.output)) return GENERAL_GUIDE;
  const reply = boundedText(body.output.filter(item => item?.type === 'message' && Array.isArray(item.content))
    .flatMap(item => item.content)
    .filter(part => part?.type === 'output_text' && typeof part.text === 'string')
    .map(part => part.text)
    .join(' '));
  const claimsAction = /(?:đã|vừa)\s+(?:được\s+)?(?:tạo đơn|đặt sân|xác nhận đơn|thanh toán thành công)/iu.test(reply);
  return claimsAction ? BOOKING_GUIDE : reply || GENERAL_GUIDE;
}

export async function chat(request, response) {
  const body = await readJson(request);
  const message = typeof body?.message === 'string' ? body.message.trim() : '';
  if (!message) return sendJson(response, 400, { message: 'Vui lòng nhập nội dung tin nhắn.' });
  if (message.length > MAX_MESSAGE_LENGTH) return sendJson(response, 400, { message: 'Tin nhắn tối đa 1000 ký tự.' });
  if (/^(?:(?:tôi )?muốn )?đặt sân[.!?]*$/iu.test(message) || /^hướng dẫn đặt sân[.!?]*$/iu.test(message)) {
    return sendJson(response, 200, { reply: BOOKING_GUIDE });
  }

  const reply = await getAdvice(message, normalizeHistory(body.history)).catch(() => GENERAL_GUIDE);
  return sendJson(response, 200, { reply });
}
