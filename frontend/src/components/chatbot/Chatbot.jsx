import React from 'react';
import { formatDate, getSlotState, money } from '../../utils';
import { todayString } from '../../store/data';
import { sendChatMessage } from '../../services/api';

const QUICK_ACTIONS = [
  'Sân nào còn trống hôm nay?',
  'Giá thuê sân bao nhiêu?',
  'Tôi muốn đặt sân'
];

const EMPTY_BOOKING = {
  sport: null,
  court: null,
  date: null,
  time: null,
  duration: null,
  payment_method: null
};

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

function getAvailableSlots(court, date, bookings) {
  return (court.slots || []).filter(slot => getSlotState({
    bookings,
    courtId: court.id,
    date,
    slotId: slot.id
  }) === 'free');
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
    const slots = getAvailableSlots(court, date, bookings);
    return slots.length ? `• ${court.name}: ${slots.slice(0, 4).map(slot => `${slot.label} (${money(slot.price)})`).join(', ')}` : null;
  }).filter(Boolean).slice(0, 5);

  if (!lines.length) return `Mình chưa thấy khung giờ trống vào ${formatDate(date)}. Bạn thử chọn ngày khác nhé.`;
  return `Các khung giờ còn trống vào ${formatDate(date)}:\n${lines.join('\n')}\n\nBạn có thể nói “đặt sân” để mình mở trang tìm sân.`;
}

function answerMessage(message, { courts, bookings, account, authenticated, onNavigate }) {
  const text = normalize(message);
  const date = parseDate(message) || todayString();
  const activeCourts = courts.filter(court => court.status === 'ACTIVE');

  if (/^(xin chao|chao|hello|hi|alo)\b/.test(text)) {
    return 'Xin chào! Mình là trợ lý SanVIP. Mình có thể giúp bạn tìm sân, xem giờ trống, kiểm tra giá và mở luồng đặt sân.';
  }

  if (/(cam on|thanks|thank you)/.test(text)) return 'Rất vui được hỗ trợ bạn. Khi cần tìm sân, cứ nhắn mình nhé!';

  if (/(lich su|don cua toi|dat cua toi|booking cua toi)/.test(text)) {
    if (!authenticated || !account?.id) return 'Bạn cần đăng nhập để xem lịch sử đặt sân. Hãy chọn “Đăng nhập” ở phía trên trang.';
    const mine = bookings.filter(booking => booking.customerId === account.id);
    if (!mine.length) return 'Bạn chưa có đơn đặt sân nào. Mình có thể đưa bạn đến trang tìm sân để bắt đầu.';
    return `Bạn đang có ${mine.length} đơn đặt sân. Hãy mở mục “Lịch sử đặt sân” trên thanh điều hướng để xem chi tiết.`;
  }

  if (/(bao tri|tam dong|khong hoat dong)/.test(text)) {
    const maintenance = courts.filter(court => court.status !== 'ACTIVE');
    return maintenance.length
      ? `Hiện đang tạm ngưng: ${maintenance.map(court => court.name).join(', ')}.`
      : 'Hiện chưa có sân nào được ghi nhận đang bảo trì.';
  }

  if (/(gia|bao nhieu|chi phi|price)/.test(text)) {
    const matches = matchingCourts(activeCourts, message);
    const target = matches.length ? matches : activeCourts;
    const lines = target.slice(0, 6).map(court => {
      const prices = (court.slots || []).map(slot => Number(slot.price)).filter(Number.isFinite);
      const min = Math.min(...prices);
      const max = Math.max(...prices);
      return `• ${court.name}: ${money(min)}${min !== max ? ` – ${money(max)}` : ''}/khung giờ`;
    });
    return lines.length ? `Mức giá hiện có:\n${lines.join('\n')}\n\nGiá thực tế phụ thuộc vào khung giờ bạn chọn.` : 'Mình chưa có dữ liệu giá sân để hiển thị.';
  }

  if (/(con trong|gio trong|khung gio|lich trong|san nao|trong hom|trong ngay)/.test(text)) {
    return summarizeAvailability(activeCourts, bookings, date, message);
  }

  if (/(dia chi|o dau|vi tri|gan nha)/.test(text)) {
    const matches = matchingCourts(activeCourts, message);
    const target = matches.length ? matches : activeCourts;
    return target.length
      ? target.slice(0, 6).map(court => `• ${court.name}: ${court.address}`).join('\n')
      : 'Mình chưa có thông tin địa chỉ sân phù hợp.';
  }

  if (/(dat san|muon dat|book san|thue san|choi san)/.test(text)) {
    const matches = matchingCourts(activeCourts, message);
    onNavigate('search');
    if (matches.length === 1) return `Mình đã mở trang tìm sân cho ${matches[0].name}. Bạn chọn ngày ${formatDate(date)} và khung giờ phù hợp nhé.`;
    return `Mình đã mở trang tìm sân. Bạn chọn môn thể thao, ngày ${formatDate(date)} và khung giờ để tiếp tục đặt sân.`;
  }

  if (/(giup|huong dan|lam duoc gi|chuc nang|help)/.test(text)) {
    return 'Bạn có thể hỏi mình:\n• Sân nào còn trống hôm nay?\n• Giá sân cầu lông bao nhiêu?\n• Địa chỉ sân tennis ở đâu?\n• Tôi muốn đặt sân';
  }

  return 'Mình chưa hiểu hoàn toàn câu hỏi. Bạn thử hỏi về sân trống, giá thuê, địa chỉ hoặc nhắn “tôi muốn đặt sân” nhé.';
}

export default function Chatbot({ courts = [], bookings = [], account, authenticated, onNavigate }) {
  const [open, setOpen] = React.useState(false);
  const [input, setInput] = React.useState('');
  const [booking, setBooking] = React.useState(EMPTY_BOOKING);
  const [lastQuestion, setLastQuestion] = React.useState('Xin chào! Bạn muốn tìm hoặc đặt sân thể thao như thế nào?');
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
    const requestBooking = booking;
    const requestQuestion = lastQuestion;
    setLoading(true);
    try {
      const result = await sendChatMessage({ message, booking: requestBooking, lastQuestion: requestQuestion });
      const reply = result.reply || 'Mình chưa nhận được câu trả lời. Bạn thử lại nhé.';
      setBooking(result.booking || requestBooking);
      setLastQuestion(reply);
      setMessages(previous => [...previous, { id: `${Date.now()}-bot`, role: 'bot', text: reply }]);
    } catch (error) {
      const reply = error.status === 503
        ? `${answerMessage(message, { courts, bookings, account, authenticated, onNavigate })}\n\n(Bản AI chưa kết nối: hãy đặt OPENAI_API_KEY ở backend để dùng đúng flow notebook.)`
        : error.message || 'Không thể kết nối chatbot. Bạn thử lại sau nhé.';
      setMessages(previous => [...previous, { id: `${Date.now()}-bot`, role: 'bot', text: reply }]);
    } finally {
      setLoading(false);
    }
  };

  const submit = event => {
    event.preventDefault();
    sendMessage(input);
  };

  return <div className="chatbot-widget">
    {open && <section className="chatbot-panel" role="dialog" aria-label="Trợ lý SanVIP">
      <header className="chatbot-header">
        <div className="chatbot-header-copy"><span className="chatbot-avatar" aria-hidden="true">S</span><div><strong>Trợ lý SanVIP</strong><small>Hỗ trợ tìm và đặt sân</small></div></div>
        <button type="button" className="chatbot-close" aria-label="Đóng chatbot" onClick={() => setOpen(false)}>×</button>
      </header>
      <div className="chatbot-messages" ref={messagesRef}>
        {messages.map(message => <div key={message.id} className={`chatbot-message chatbot-message-${message.role}`}><span>{message.text}</span></div>)}
        {loading && <div className="chatbot-message chatbot-message-bot"><span>Đang xử lý thông tin đặt sân...</span></div>}
      </div>
      <div className="chatbot-quick-actions">{QUICK_ACTIONS.map(action => <button type="button" key={action} disabled={loading} onClick={() => sendMessage(action)}>{action}</button>)}</div>
      <form className="chatbot-form" onSubmit={submit}><input value={input} disabled={loading} onChange={event => setInput(event.target.value)} placeholder="Nhập câu hỏi của bạn..." aria-label="Tin nhắn cho chatbot" /><button type="submit" disabled={loading} aria-label="Gửi tin nhắn">➤</button></form>
    </section>}
    <button type="button" className={`chatbot-launcher ${open ? 'is-open' : ''}`} aria-expanded={open} aria-label={open ? 'Đóng trợ lý SanVIP' : 'Mở trợ lý SanVIP'} onClick={() => setOpen(value => !value)}><span className="chatbot-launcher-icon">{open ? '×' : '✦'}</span><span>Trợ lý</span></button>
  </div>;
}
