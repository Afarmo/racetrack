import { Server } from 'socket.io';
import RaceManager from '../server/services/RaceManager.js';

export function initSocket(server) {
  const io = new Server(server, {
    transports: ['websocket'],
  });

  const raceManager = new RaceManager();

  io.on('connection', (socket) => {
    console.log(`Client connected: ${socket.id}`);

    socket.emit('sessions:updated', raceManager.getUpcomingSessions());

    socket.on('disconnect', (socket) => {
      console.log(`Client disconnected: ${socket.id}`);
    });

    socket.on('sessions:create', () => {
      raceManager.createSession();
      const sessions = raceManager.getUpcomingSessions();
      io.emit('sessions:updated', sessions);
    });

    socket.on('drivers:update', (driverObj, callback) => {
      try {
        const { sessionId, driverId, name, carNumber } = driverObj;

        raceManager.updateDriver(sessionId, driverId, name, carNumber);

        const sessions = raceManager.getUpcomingSessions();
        io.emit('sessions:updated', sessions);

        callback({ success: true });
      } catch (error) {
        callback({
          success: false,
          error: error.message,
        });
      }
    });

    socket.on('drivers:add', (driverObj, callback) => {
      try {
        const { sessionId, name, carNumber } = driverObj;

        raceManager.addDriver(sessionId, name, carNumber);

        const sessions = raceManager.getUpcomingSessions();

        io.emit('sessions:updated', sessions);

        callback({ success: true });
      } catch (error) {
        callback({
          success: false,
          error: error.message,
        });
      }
    });

    socket.on('drivers:remove', ({ sessionId, driverId }) => {
      raceManager.removeDriver(sessionId, driverId);
      io.emit('sessions:updated', raceManager.getUpcomingSessions());
    });

    socket.on('sessions:remove', (sessionId) => {
      // Remove the session using RaceManager
      raceManager.removeSession(sessionId);
      // Retrieve the remaining upcoming sessions
      const sessions = raceManager.getUpcomingSessions();

      // Broadcast "sessions:updated"
      io.emit('sessions:updated', sessions);
    });
  });

  return io;
}
