import React from 'react';
import { formatDate, getAvailableCourtSlots, money } from '../../utils';
import { todayString } from '../../store/data';
import { sendChatMessage } from '../../services/api';

const QUICK_ACTIONS = [
  'Sân nào còn trống hôm nay?',
  'Giá thuê sân bao nhiêu?',
  'Hướng dẫn đặt sân'
];
const MAX_HISTORY = 10;
const MAX_MESSAGE_LENGTH = 1000;

const normalize = value => String(value || '')
  .normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '')
  .replace(/[đĐ]/g, 'd')
  .toLowerCase()
  .trim();

const addDays = (date, days) => {
  const result = new Date(`${date}T00:00:00`);
  result.setDate(result.getDate() + days);
  return todayString(result);
};

function parseDate(message) {
  const text = normalize(message);
  const today = todayString();
  if (/\b(hom nay|nay)\b/.test(text)) return today;
  if (/\b(ngay mai|mai)\b/.test(text)) return addDays(today, 1);
  if (/\b(ngay kia)\b/.test(text)) return addDays(today, 2);

  const match = text.match(/\b(\d{1,2})[\/.\-](\d{1,2})(?:[\/.\-](\d{4}))?\b/);
  if (!match) return null;
  const year = Number(match[3] || today.slice(0, 4));
  const month = String(Number(match[2])).padStart(2, '0');
  const day = String(Number(match[1])).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function matchingCourts(courts, message) {
  const text = normalize(message);
  return courts.filter(court => {
    const searchable = normalize(`${court.name} ${court.type} ${court.address}`);
    return searchable.includes(text) || text.split(/\s+/).filter(Boolean).some(word => word.length > 2 && searchable.includes(word));
  });
}

function summarizeAvailability(courts, bookings, date, message) {
  const text = normalize(message);
  const activeCourts = courts.filter(court => court.status === 'ACTIVE');
  const matches = activeCourts.filter(court => {
    const searchable = normalize(`${court.name} ${court.type} ${court.address}`);
    return text.includes(searchable) || searchable.split(/\s+/).some(word => word.length > 3 && text.includes(word));
  });
  const targetCourts = matches.length ? matches : activeCourts;
  const lines = targetCourts.map(court => {
    const slots = getAvailableCourtSlots(court, date, bookings);
    return slots.length ? `• ${court.name}: ${slots.slice(0, 4).map(slot => `${slot.label} (${money(slot.price)})`).join(', ')}` : null;
  }).filter(Boolean).slice(0, 5);

  if (!lines.length) return `Mình chưa thấy khung giờ trống vào ${formatDate(date)}. Bạn thử chọn ngày khác nhé.`;
  return `Một số khung giờ còn trống vào ${formatDate(date)}:\n${lines.join('\n')}`;
}

function getSiteContext(message, courts, bookings) {
  const text = normalize(message);
  const date = parseDate(message) || todayString();
  const activeCourts = courts.filter(court => court.status === 'ACTIVE');

  if (/\bsan\b/.test(text) && /\b(bao tri|tam dong|khong hoat dong)\b/.test(text)) {
    const maintenance = courts.filter(court => court.status !== 'ACTIVE');
    return maintenance.length
      ? `Hiện đang tạm ngưng: ${maintenance.map(court => court.name).join(', ')}.`
      : 'Hiện chưa có sân nào được ghi nhận đang bảo trì.';
  }

  if (/\b(san|thue|cau long|pickleball|tennis|bong da|bong ro)\b/.test(text) && /\b(gia|bao nhieu tien|chi phi|price)\b/.test(text)) {
    const matches = matchingCourts(activeCourts, message);
    const target = matches.length ? matches : activeCourts;
    const lines = target.map(court => {
      const prices = (court.slots || []).map(slot => Number(slot.price)).filter(Number.isFinite);
      if (!prices.length) return null;
      const min = Math.min(...prices);
      const max = Math.max(...prices);
      return `• ${court.name}: ${money(min)}${min !== max ? ` – ${money(max)}` : ''}/khung giờ`;
    }).filter(Boolean).slice(0, 6);
    return lines.length ? `Mức giá hiện có:\n${lines.join('\n')}\n\nGiá thực tế phụ thuộc vào khung giờ bạn chọn.` : 'Mình chưa có dữ liệu giá sân để hiển thị.';
  }

  if (/\b(con trong|gio trong|lich trong|san nao|trong hom|trong ngay)\b/.test(text)) {
    return summarizeAvailability(activeCourts, bookings, date, message);
  }

  if (/\b(san|cau long|pickleball|tennis|bong da|bong ro)\b/.test(text) && /\b(dia chi|o dau|vi tri|gan nha)\b/.test(text)) {
    const matches = matchingCourts(activeCourts, message);
    const target = matches.length ? matches : activeCourts;
    return target.length
      ? target.slice(0, 6).map(court => `• ${court.name}: ${court.address}`).join('\n')
      : 'Mình chưa có thông tin địa chỉ sân phù hợp.';
  }
  return null;
}

function getHelpReply(message) {
  const text = normalize(message);
  if (/\b(huy don|huy lich|huy san)\b/.test(text)) {
    return 'Mở Lịch sử đặt sân, chọn đơn đang chờ hoặc đã xác nhận và chọn Hủy lịch. Bạn có thể hủy trước giờ chơi ít nhất 2 giờ.';
  }
  if (/\b(thanh toan|tra tien)\b/.test(text)) {
    return 'Khi đặt sân, bạn có thể chọn tiền mặt tại sân hoặc QR mô phỏng. Trạng thái thanh toán hiển thị trong Lịch sử đặt sân.';
  }
  if (/\b(dat san|muon dat|book san|thue san)\b/.test(text)) {
    return 'Chọn Tìm sân, lọc theo loại sân, ngày và giờ chơi. Đăng nhập, chọn khung giờ còn trống và gửi đơn để quản trị viên xác nhận.';
  }
  return null;
}

export default function Chatbot({ courts = [], bookings = [], onNavigate }) {
  const [open, setOpen] = React.useState(false);
  const [input, setInput] = React.useState('');
  const [history, setHistory] = React.useState([]);
  const [loading, setLoading] = React.useState(false);
  const [messages, setMessages] = React.useState([
    { id: 'welcome', role: 'bot', text: 'Xin chào! Mình có thể giúp bạn tìm sân, xem giờ trống và hướng dẫn đặt sân.' }
  ]);
  const messagesRef = React.useRef(null);

  React.useEffect(() => {
    if (messagesRef.current) messagesRef.current.scrollTop = messagesRef.current.scrollHeight;
  }, [messages, open]);

  const sendMessage = async value => {
    const message = String(value || '').trim();
    if (!message || loading) return;
    setInput('');
    setMessages(previous => [...previous, { id: `${Date.now()}-user`, role: 'user', text: message }]);
    setLoading(true);
    try {
      const localReply = getSiteContext(message, courts, bookings) || getHelpReply(message);
      const reply = localReply || (await sendChatMessage({ message, history })).reply;
      setHistory(previous => [
        ...previous,
        { role: 'user', content: message },
        { role: 'assistant', content: reply }
      ].slice(-MAX_HISTORY));
      setMessages(previous => [...previous, { id: `${Date.now()}-bot`, role: 'bot', text: reply }]);
    } catch {
      const reply = 'Bạn có thể mở Tìm sân để xem giá và lịch trống, hoặc hỏi mình cách đặt sân, hủy đơn và thanh toán.';
      setMessages(previous => [...previous, { id: `${Date.now()}-bot`, role: 'bot', text: reply }]);
    } finally {
      setLoading(false);
    }
  };

  const submit = event => {
    event.preventDefault();
    sendMessage(input);
  };

  const findCourts = () => {
    onNavigate('search');
    setOpen(false);
  };

  return <div className="chatbot-widget">
    {open && <section className="chatbot-panel" role="dialog" aria-label="Trợ lý SanVIP">
      <header className="chatbot-header">
        <div className="chatbot-header-copy"><span className="chatbot-avatar" aria-hidden="true">S</span><div><strong>Trợ lý SanVIP</strong><small>Hỗ trợ tìm và đặt sân</small></div></div>
        <button type="button" className="chatbot-close" aria-label="Đóng chatbot" onClick={() => setOpen(false)}>×</button>
      </header>
      <div className="chatbot-messages" ref={messagesRef} role="log" aria-label="Hội thoại">
        {messages.map(message => <div key={message.id} className={`chatbot-message chatbot-message-${message.role}`}><span>{message.text}</span></div>)}
        {loading && <div className="chatbot-message chatbot-message-bot"><span>Đang soạn câu trả lời...</span></div>}
      </div>
      <div className="chatbot-quick-actions">
        {QUICK_ACTIONS.map(action => <button type="button" key={action} disabled={loading} onClick={() => sendMessage(action)}>{action}</button>)}
        <button type="button" onClick={findCourts}>Tìm sân</button>
      </div>
      <form className="chatbot-form" onSubmit={submit}><input value={input} maxLength={MAX_MESSAGE_LENGTH} disabled={loading} onChange={event => setInput(event.target.value)} placeholder="Nhập câu hỏi của bạn..." aria-label="Tin nhắn cho chatbot" /><button type="submit" disabled={loading} aria-label="Gửi tin nhắn">➤</button></form>
    </section>}
    <button type="button" className={`chatbot-launcher ${open ? 'is-open' : ''}`} aria-expanded={open} aria-label={open ? 'Đóng trợ lý SanVIP' : 'Mở trợ lý SanVIP'} onClick={() => setOpen(value => !value)}><span className="chatbot-launcher-icon">{open ? '×' : '✦'}</span><span>Trợ lý</span></button>
  </div>;
}
