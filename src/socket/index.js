import { Server } from 'socket.io';

export function initSocket(server) {
  const io = new Server(server, {
    transports: ['websocket'],
  });

  io.on('connection', (socket) => {
    console.log(`Client connected: ${socket.id}`);

    socket.on('disconnect', (socket) => {
      console.log(`Client disconnected: ${socket.id}`);
    });

    return io;
  });
}
