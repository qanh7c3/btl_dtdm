import { io } from 'socket.io-client';

const rawSocketUrl = import.meta.env.VITE_SOCKET_URL;
const isLocalSocket = rawSocketUrl && (rawSocketUrl.includes('localhost') || rawSocketUrl.includes('127.0.0.1'));

export const IS_SOCKET_ENABLED = true;

const SOCKET_URL = import.meta.env.PROD
  ? (rawSocketUrl && !isLocalSocket ? rawSocketUrl : undefined)
  : (rawSocketUrl || 'http://localhost:5000');

export const socket = io(SOCKET_URL, {
  autoConnect: true,
  reconnection: true,
  reconnectionAttempts: 5,
  reconnectionDelay: 2000,
  transports: ['websocket', 'polling']
});

export default socket;
