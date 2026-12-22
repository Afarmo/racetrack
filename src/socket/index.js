import { Server } from 'socket.io';
import RaceManager from '../server/services/RaceManager.js';

export function initSocket(server) {
  const io = new Server(server, {
    transports: ['websocket'],
  });

  const raceManager = new RaceManager()

  io.on('connection', (socket) => {
    console.log(`Client connected: ${socket.id}`);
  
    socket.emit("sessions:updated", raceManager.getUpcomingSessions());

  socket.on('disconnect', (socket) => {
      console.log(`Client disconnected: ${socket.id}`);
    });
  

  socket.on("sessions:create", ()=>{
    raceManager.createSession();
    const sessions = raceManager.getUpcomingSessions()
    io.emit("sessions:updated", sessions);
  })  

  socket.on("drivers:add", (driverObj) => {
    // Extract the properties from driverObj
     // const { sessionId, name, carNumber } = driverObj;
      const sessionId = driverObj.sessionId
      const name = driverObj.name
      const carNumber = driverObj.carNumber
    // Register the driver using raceManager.addDriver()
      raceManager.addDriver(sessionId, name)
    // Retrieve the updated upcoming sessions
      const sessions = raceManager.getUpcomingSessions()
    // Broadcast "sessions:updated"
      io.emit("sessions:updated", sessions)
  });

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
