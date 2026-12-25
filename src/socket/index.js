import { Server } from 'socket.io';
import RaceManager from '../server/services/RaceManager.js';
import { authenticateSocket } from './auth.js';


export function initSocket(server) {
  const io = new Server(server, {
    transports: ['websocket'],
  });

  const raceManager = new RaceManager();
  io.use(authenticateSocket);
  io.on('connection', (socket) => {
    //Connection lifecycle
    console.log(`Client connected: ${socket.id}`);
     console.log(`Role: ${socket.data.role}`);

    socket.on('disconnect', (socket) => {
      console.log(`Client disconnected: ${socket.id}`);
    });

    //Race Session Management
    socket.emit('sessions:updated', raceManager.getUpcomingSessions());
    socket.on('sessions:create', () => {
      raceManager.createSession();
      const sessions = raceManager.getUpcomingSessions();
      io.emit('sessions:updated', sessions);
    });
    socket.on('sessions:remove', (sessionId) => {
      raceManager.removeSession(sessionId);
      const sessions = raceManager.getUpcomingSessions();
      io.emit('sessions:updated', sessions);
    });

    //Driver Management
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
  });

  return io;
}
