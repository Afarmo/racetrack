import { randomUUID } from "node:crypto";

import RaceSession from "../models/RaceSession.js";
import Driver from "../models/Driver.js";
import Car from "../models/Car.js";


class RaceManager {

    constructor() {
        this.sessions = [];
    }

    createSession() {
        const session = new RaceSession(randomUUID());

        this.sessions.push(session);

        return session;
    }

    getUpcomingSessions() {
        return this.sessions.filter(
            session => session.status === "upcoming"
        );
    }

    addDriver(sessionId, name) {
         const session = this.getSessionById(sessionId);

         if (!session) {
            throw new Error("Session not found");
        }

        if (session.status !== "upcoming") {
            throw new Error("Cannot modify a session that has started");
        }

        const normalizedName = name.trim().toLowerCase();

        if (!normalizedName) {
            throw new Error("Driver name cannot be empty");
        }

        if (session.drivers.length >= 8) {
            throw new Error("A session cannot have more than 8 drivers");
        }

        const nameExists = session.drivers.some(
            driver => driver.name.toLowerCase() === normalizedName
        );

         if (nameExists) {
            throw new Error("This driver is already registered");
        }

        const usedCars = session.cars.map(car => car.number);

        const carNumber = Array.from(
            { length: 8 },
            (_, index) => index + 1
        ).find(number => !usedCars.includes(number));

        if(!carNumber) {
            throw new Error("No car is available at the moment")
        }

        const driver = new Driver(normalizedName, carNumber);

        const car = new Car(carNumber, driver.id);

        session.drivers.push(driver);
        session.cars.push(car);

        return { driver, car };
    }


}

export default RaceManager;