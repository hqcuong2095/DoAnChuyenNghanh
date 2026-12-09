import { sendJson } from '../../utils/http.js';
import { sessionAccount } from '../auth/sessionService.js';
import { visibleState } from './visibleState.js';

export async function getState(_request, response) {
  sendJson(response, 200, await visibleState(await sessionAccount(_request)));
}

export function getHealth(_request, response) {
  sendJson(response, 200, { ok: true, service: 'sanvip-backend', time: new Date().toISOString() });
}
