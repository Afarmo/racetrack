import RaceManager from "./services/raceManager.js";

const manager = new RaceManager();

// Create session
const session = manager.createSession();

// Add drivers
manager.addDriver(session.id, "John");
manager.addDriver(session.id, "Sarah");

// Display sessions
console.log(manager.getUpcomingSessions());

// Try adding duplicate
try {
    manager.addDriver(session.id, "john");
} catch (error) {
    console.log(error.message);
}

// Remove driver
manager.removeDriver(
    session.id,
    session.drivers[0].id
);

console.log(manager.getUpcomingSessions());