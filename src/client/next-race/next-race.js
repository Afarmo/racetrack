import { socket } from '../shared/socket.js';

socket.on('connect', () => {
  console.log('Connected: ', socket.id);
});

socket.on('disconnect', () => {
  console.log('Disconnected');
});

socket.connect();
