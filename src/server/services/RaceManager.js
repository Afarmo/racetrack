import { randomUUID } from 'node:crypto';

import RaceSession from '../models/RaceSession.js';
import Driver from '../models/Driver.js';
import Car from '../models/Car.js';
class RaceManager {
  constructor() {
    this.sessions = [];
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

  addDriver(sessionId, name, requestedCar = "auto") {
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
    if (requestedCar === "auto"){
            carNumber = Array.from({ length: 8 }, (_, index) => index + 1).find(
              (number) => !usedCars.includes(number) );
    }else{
      const requestedCarNumber = Number(requestedCar)
      if (!Number.isInteger(requestedCarNumber) || requestedCarNumber < 1 || requestedCarNumber > 8){
        throw new Error('Invalid Car Number');
      }
      if (usedCars.includes(requestedCarNumber)){
        throw new Error('this car is already occupied');
      }
      carNumber = requestedCarNumber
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

  updateDriver(sessionId, driverId, newName, requestedCar = "auto") {
    const session = this.getSessionById(sessionId);

    if (!session || session.status !== "upcoming") {
        throw new Error("Upcoming session not found");
    }

    const driver = session.drivers.find(d => d.id === driverId);

    if (!driver) {
        throw new Error("Driver not found");
    }

    if (typeof newName !== "string") {
        throw new Error("Invalid driver name");
    }

    const normalizedName = newName.trim();

    if (!normalizedName) {
        throw new Error("Driver name cannot be empty");
    }

    const nameExists = session.drivers.some(
        existingDriver =>
            existingDriver.id !== driverId &&
            existingDriver.name.toLowerCase() === normalizedName.toLowerCase()
    );

    if (nameExists) {
        throw new Error("This driver name is already registered");
    }

    const car = session.cars.find(c => c.driverId === driverId);

    if (!car) {
        throw new Error("Car not found");
    }

    const usedCars = session.cars
        .filter(c => c.driverId !== driverId)
        .map(c => c.number);

    let assignedCar = driver.carNumber;

    if (requestedCar !== "auto") {
        const number = Number(requestedCar);

        if (!Number.isInteger(number) || number < 1 || number > 8) {
            throw new Error("Invalid car number");
        }

        if (usedCars.includes(number)) {
            throw new Error("This car is already occupied");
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
    this.sessions = this.sessions.filter((session) => session.id !== sessionId);

    return true;
  }
}

export default RaceManager;
