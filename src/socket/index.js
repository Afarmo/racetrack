import { Server } from 'socket.io';
import RaceManager from '../server/services/RaceManager.js';
import { authenticateSocket } from './auth.js';

export function initSocket(server) {
  const io = new Server(server, {
    transports: ['websocket'],
  });

  const raceManager = new RaceManager();
  function getRaceState() {
    const activeSession = raceManager.getActiveSession();

    return {
        activeSession: activeSession ?? null,
        nextSession: raceManager.getNextSession() ?? null,
        leaderboardSession: raceManager.getLeaderboardSession(),
        raceMode: activeSession?.raceMode ?? 'danger',
        remainingTime: raceManager.getRemainingTime(),
        raceDeadline: raceManager.raceDeadline,
    };
}

  function broadcastRaceState() {
    io.emit('race:updated', getRaceState());

    io.emit('sessions:updated', raceManager.getUpcomingSessions());
  }

  raceManager.on('race:changed', broadcastRaceState);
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
      broadcastRaceState();
    });
    socket.on('sessions:remove', (sessionId) => {
      raceManager.removeSession(sessionId);
      broadcastRaceState();
    });

    //Driver Management
    socket.on('drivers:update', (driverObj, callback) => {
      try {
        const { sessionId, driverId, name, carNumber } = driverObj;

        raceManager.updateDriver(sessionId, driverId, name, carNumber);

        broadcastRaceState();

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

        broadcastRaceState();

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
      broadcastRaceState();
    });
    /////////////////////////////////////////////////////////
    /* Race control calls */

    socket.emit('race:updated', getRaceState());
    socket.on('race:start', (callback) => {
      try {
        if (socket.data.role !== 'safety') {
          throw new Error('Unauthorized');
        }

        raceManager.startRace();

        callback?.({ success: true });
      } catch (error) {
        callback?.({
          success: false,
          error: error.message,
        });
      }
    });

    socket.on('race:mode', (mode, callback) => {
      try {
        if (socket.data.role !== 'safety') {
          throw new Error('Unauthorized');
        }

        raceManager.setRaceMode(mode);

        callback?.({ success: true });
      } catch (error) {
        callback?.({
          success: false,
          error: error.message,
        });
      }
    });

    socket.on('race:end', (callback) => {
      try {
        if (socket.data.role !== 'safety') {
          throw new Error('Unauthorized');
        }

        raceManager.endSession();

        callback?.({ success: true });
      } catch (error) {
        callback?.({
          success: false,
          error: error.message,
        });
      }
    });

    // Lap-line Tracker

  socket.on('laps:record', (carNumber, callback) => {
      try {
          if (socket.data.role !== 'observer') {
              throw new Error('Unauthorized');
          }

          if (!Number.isInteger(carNumber)) {
              throw new Error('Invalid car number');
          }

          raceManager.recordLap(carNumber);

          if (typeof callback === 'function') {
              callback({ success: true });
          }
      } catch (error) {
          if (typeof callback === 'function') {
            callback({
                  success: false,
                  error: error.message,
              });
          }
      }
    });

  });

  return io;
}
