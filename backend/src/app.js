import http from 'node:http';
import { routeRequest } from './routes/index.js';

export function createApp() {
  return http.createServer(routeRequest);
}
