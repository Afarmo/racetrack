import { randomUUID } from 'node:crypto';

import RaceSession from '../models/RaceSession.js';
import Driver from '../models/Driver.js';
import Car from '../models/Car.js';
import { config } from '../config.js';
import { EventEmitter } from 'node:events';

export class RaceManager extends EventEmitter {
  constructor() {
    super();
    this.sessions = [];
    this.raceTimer = null;
    this.raceDeadline = null;
  }

  createSession() {
    const session = new RaceSession(randomUUID());

    this.sessions.push(session);

    return session;
  }

  getSessionById(sessionId) {
    return this.sessions.find((session) => session.id === sessionId);
  }

  getUpcomingSessions() {
    return this.sessions.filter((session) => session.status === 'upcoming');
  }

  addDriver(sessionId, name, requestedCar = 'auto') {
    const session = this.getSessionById(sessionId);

    if (!session) {
      throw new Error('Session not found');
    }

    if (session.status !== 'upcoming') {
      throw new Error('Cannot modify a session that has started');
    }

    const normalizedName = name.trim().toLowerCase();

    if (!normalizedName) {
      throw new Error('Driver name cannot be empty');
    }

    if (session.drivers.length >= 8) {
      throw new Error('A session cannot have more than 8 drivers');
    }

    const nameExists = session.drivers.some(
      (driver) => driver.name.toLowerCase() === normalizedName,
    );

    if (nameExists) {
      throw new Error('This driver is already registered');
    }

    let carNumber;
    const usedCars = session.cars.map((car) => car.number);
    if (requestedCar === 'auto') {
      carNumber = Array.from({ length: 8 }, (_, index) => index + 1).find(
        (number) => !usedCars.includes(number),
      );
    } else {
      const requestedCarNumber = Number(requestedCar);
      if (
        !Number.isInteger(requestedCarNumber) ||
        requestedCarNumber < 1 ||
        requestedCarNumber > 8
      ) {
        throw new Error('Invalid Car Number');
      }
      if (usedCars.includes(requestedCarNumber)) {
        throw new Error('this car is already occupied');
      }
      carNumber = requestedCarNumber;
    }

    if (!carNumber) {
      throw new Error('No car is available at the moment');
    }

    const driver = new Driver(normalizedName, carNumber);

    const car = new Car(carNumber, driver.id);

    session.drivers.push(driver);
    session.cars.push(car);

    return { driver, car };
  }

  updateDriver(sessionId, driverId, newName, requestedCar = 'auto') {
    const session = this.getSessionById(sessionId);

    if (!session || session.status !== 'upcoming') {
      throw new Error('Upcoming session not found');
    }

    const driver = session.drivers.find((d) => d.id === driverId);

    if (!driver) {
      throw new Error('Driver not found');
    }

    if (typeof newName !== 'string') {
      throw new Error('Invalid driver name');
    }

    const normalizedName = newName.trim();

    if (!normalizedName) {
      throw new Error('Driver name cannot be empty');
    }

    const nameExists = session.drivers.some(
      (existingDriver) =>
        existingDriver.id !== driverId &&
        existingDriver.name.toLowerCase() === normalizedName.toLowerCase(),
    );

    if (nameExists) {
      throw new Error('This driver name is already registered');
    }

    const car = session.cars.find((c) => c.driverId === driverId);

    if (!car) {
      throw new Error('Car not found');
    }

    const usedCars = session.cars.filter((c) => c.driverId !== driverId).map((c) => c.number);

    let assignedCar = driver.carNumber;

    if (requestedCar !== 'auto') {
      const number = Number(requestedCar);

      if (!Number.isInteger(number) || number < 1 || number > 8) {
        throw new Error('Invalid car number');
      }

      if (usedCars.includes(number)) {
        throw new Error('This car is already occupied');
      }

      assignedCar = number;
    }
    driver.name = normalizedName;
    driver.carNumber = assignedCar;
    car.number = assignedCar;

    return driver;
  }

  removeDriver(sessionId, driverId) {
    const session = this.getSessionById(sessionId);

    if (!session || session.status !== 'upcoming') {
      throw new Error('Upcoming session not found');
    }

    const driverExists = session.drivers.some((driver) => driver.id === driverId);

    if (!driverExists) {
      throw new Error('Driver not found');
    }

    session.drivers = session.drivers.filter((driver) => driver.id !== driverId);

    session.cars = session.cars.filter((car) => car.driverId !== driverId);

    return true;
  }

  removeSession(sessionId) {
    const session = this.getSessionById(sessionId);

    if (!session) {
      throw new Error('Session not found');
    }

    if (session.status !== 'upcoming') {
      throw new Error('Only upcoming sessions can be removed');
    }

    this.sessions = this.sessions.filter((s) => s.id !== sessionId);
  }

  getActiveSession() {
    return this.sessions.find((s) => s.status === 'active');
  }
  getNextSession() {
    return this.sessions.find((s) => s.status === 'upcoming');
  }
  startRace() {
    if (this.getActiveSession()) {
      throw new Error('A race is already active');
    }

    const session = this.getNextSession();

    if (!session) {
      throw new Error('No upcoming races');
    }

    session.status = 'active';
    session.raceMode = 'safe';
    session.startTime = Date.now();
    this.startRaceTimer();

    this.emit('race:changed');
    return session;
  }
  setRaceMode(mode) {
    const modes = ['safe', 'hazard', 'danger', 'finish'];

    if (!modes.includes(mode)) {
      throw new Error('Invalid race mode');
    }

    const session = this.getActiveSession();

    if (!session) {
      throw new Error('No active race');
    }

    if (session.raceMode === 'finish') {
      throw new Error('Race has already finished');
    }

    session.raceMode = mode;
    if (mode === 'finish') {
      this.stopRaceTimer();
    }

    this.emit('race:changed');
    return session;
  }

  finishRace() {
    return this.setRaceMode('finish');
  }
  endSession() {
    const session = this.getActiveSession();

    if (!session) {
      throw new Error('No active race');
    }

    if (session.raceMode !== 'finish') {
      throw new Error('Race must be finished first');
    }

    session.status = 'completed';
    session.raceMode = 'danger';
    session.endTime = Date.now();

    this.emit('race:changed');
    return session;
  }

  getRemainingTime() {
    if (this.raceDeadline === null) {
      return 0;
    }

    return Math.max(0, Math.ceil((this.raceDeadline - Date.now()) / 1000));
  }

  startRaceTimer() {
    this.stopRaceTimer();

    const session = this.getActiveSession();

    if (!session || session.raceMode === 'finish') {
      throw new Error('No running race');
    }

    const duration = config.raceDuration * 1000;

    this.raceDeadline = Date.now() + duration;

    this.raceTimer = setTimeout(() => {
      this.finishRace();
    }, duration);
  }
  stopRaceTimer() {
    clearTimeout(this.raceTimer);

    this.raceTimer = null;
    this.raceDeadline = null;
  }

  recordLap(carNumber) {
    const session = this.getActiveSession();

    if (!session) {
        throw new Error('No active race');
    }

    const car = session.cars.find((car) => car.number === carNumber);

    if (!car) {
        throw new Error('Car not found');
    }

    const now = Date.now();

    if (car.lastCrossingTime !== null) {
        const lapTime = now - car.lastCrossingTime;

        car.laps.push(lapTime);
        car.lastLapTime = lapTime;
        car.fastestLap = Math.min(...car.laps);
    }

    car.lastCrossingTime = now;
    car.currentLap++;

    this.emit('race:changed');

    return car;
  }

  getLastCompletedSession() {
    return this.sessions.findLast(
        (session) => session.status === 'completed'
    );
  }

  getLeaderboardSession() {
    return this.getActiveSession()
        ?? this.getLastCompletedSession()
        ?? null;
}

}

export default RaceManager;
