export const socket = window.io({
  transports: ['websocket'],
  autoConnect: false,
});
