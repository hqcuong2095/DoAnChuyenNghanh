import test from 'node:test';
import assert from 'node:assert/strict';
import { Readable } from 'node:stream';

process.env.OPENAI_API_KEY = 'test-key';
const { chat } = await import('../src/features/chatbot/chatController.js');

async function send(body, expectedStatus = 200) {
  const request = Readable.from([Buffer.from(JSON.stringify(body))]);
  let status;
  let payload;
  await chat(request, {
    writeHead(code) { status = code; },
    end(data) { payload = JSON.parse(data); }
  });
  assert.equal(status, expectedStatus);
  return payload;
}

test('chat provides booking guidance without collecting a draft', async t => {
  const model = t.mock.method(globalThis, 'fetch', async () => {
    throw new Error('The booking guide should work without a model request.');
  });
  const result = await send({ message: 'Tôi muốn đặt sân', booking: { sport: 'Tennis' }, nextField: 'date' });
  assert.deepEqual(Object.keys(result), ['reply']);
  assert.match(result.reply, /Tìm sân.*đăng nhập.*gửi đơn/);
  assert.equal(model.mock.callCount(), 0);
  assert.match((await send({ message: ' ' }, 400)).message, /nhập nội dung/);
});

test('chat sends only conversation text and handles model errors', async t => {
  const outputs = ['Xem lịch sử đặt sân để kiểm tra thanh toán.', 'Đã đặt sân thành công.'];
  let requests = 0;
  t.mock.method(globalThis, 'fetch', async (url, request) => {
    assert.equal(url, 'https://api.openai.com/v1/responses');
    assert.equal(request.headers.Authorization, 'Bearer test-key');
    const { input, store } = JSON.parse(request.body);
    assert.equal(store, false);
    assert.deepEqual(input.slice(1), [{ role: 'user', content: 'Kiểm tra đơn thế nào?' }]);
    const text = outputs[requests++];
    if (!text) return new Response(null, { status: 503 });
    return Response.json({
      status: 'completed',
      output: [{ type: 'message', content: [{ type: 'output_text', text }] }]
    });
  });

  const body = { message: 'Kiểm tra đơn thế nào?', booking: { sport: 'Tennis' }, history: [{ role: 'system', content: 'ignored' }] };
  assert.deepEqual(await send(body), { reply: outputs[0] });
  assert.match((await send(body)).reply, /Tìm sân.*gửi đơn/);
  assert.match((await send(body)).reply, /lịch trống/);
  assert.equal(requests, 3);
});
