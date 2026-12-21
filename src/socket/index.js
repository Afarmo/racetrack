import { Server } from 'socket.io';
import RaceManager from '../server/services/RaceManager.js';

export function initSocket(server) {
  const io = new Server(server, {
    transports: ['websocket'],
  });

  const raceManager = new RaceManager()

  io.on('connection', (socket) => {
    console.log(`Client connected: ${socket.id}`);

  socket.on('disconnect', (socket) => {
      console.log(`Client disconnected: ${socket.id}`);
    });


  socket.on("sessions:create", ()=>{
    raceManager.createSession();
    const sessions = raceManager.getUpcomingSessions()
    io.emit("sessions:updated", sessions);
  })  

  socket.on("sessions:remove", (sessionId) => {
    // Remove the session using RaceManager
    raceManager.removeSession(sessionId)
    // Retrieve the remaining upcoming sessions
    const sessions = raceManager.getUpcomingSessions()
    
    // Broadcast "sessions:updated"
    io.emit("sessions:updated", sessions);
});

  });


return io;

}
