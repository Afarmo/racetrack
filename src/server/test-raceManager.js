import RaceManager from './services/RaceManager.js';
import assert from 'node:assert/strict';
import { config } from './config.js';
const manager = new RaceManager();

// Create session
function testRaceLifecycle() {
  const manager = new RaceManager();

  const session1 = manager.createSession();
  const session2 = manager.createSession();

  try {
    // Test starting a race
    manager.startRace();

    assert.equal(session1.status, 'active');
    assert.equal(session1.raceMode, 'safe');
    assert.equal(manager.getActiveSession(), session1);
    assert.equal(manager.getNextSession(), session2);

    // Started race disappears from upcoming sessions
    assert.equal(manager.getUpcomingSessions().length, 1);

    // Cannot start another race
    assert.throws(() => manager.startRace());

    // Test race modes
    manager.setRaceMode('hazard');
    assert.equal(session1.raceMode, 'hazard');

    manager.setRaceMode('danger');
    assert.equal(session1.raceMode, 'danger');

    manager.setRaceMode('safe');
    assert.equal(session1.raceMode, 'safe');

    // Invalid mode
    assert.throws(() => manager.setRaceMode('invalid'));

    // Cannot end an unfinished race
    assert.throws(() => manager.endSession());

    // Finish the race
    manager.finishRace();
    assert.equal(session1.raceMode, 'finish');

    // Cannot change mode after finishing
    assert.throws(() => manager.setRaceMode('safe'));

    // Timer should be stopped
    assert.equal(manager.raceTimer, null);

    // End the session
    manager.endSession();

    assert.equal(session1.status, 'completed');
    assert.equal(session1.raceMode, 'danger');
    assert.equal(manager.getActiveSession(), undefined);

    // Start the next race
    manager.startRace();

    assert.equal(manager.getActiveSession(), session2);
    assert.equal(session2.raceMode, 'safe');

    console.log('PASS: Race lifecycle');
  } finally {
    manager.stopRaceTimer();
  }
}

async function testRaceTimer() {
  const manager = new RaceManager();
  const originalDuration = config.raceDuration;

  try {
    config.raceDuration = 1;

    const session = manager.createSession();

    manager.startRace();

    assert.equal(session.raceMode, 'safe');
    assert.equal(manager.getRemainingTime(), 1);

    // Wait for the timer to expire
    await new Promise((resolve) => setTimeout(resolve, 1200));

    assert.equal(session.raceMode, 'finish');
    assert.equal(manager.getRemainingTime(), 0);
    assert.equal(manager.raceTimer, null);

    // Session remains active until the official ends it
    assert.equal(session.status, 'active');

    console.log('PASS: Automatic race finish');
  } finally {
    manager.stopRaceTimer();
    config.raceDuration = originalDuration;
  }
}

function testActiveSessionProtection() {
  const manager = new RaceManager();

  const session = manager.createSession();

  manager.addDriver(session.id, 'Alex', 3);

  const driver = session.drivers[0];
  const originalName = driver.name;
  const originalCarNumber = driver.carNumber;
  try {
    manager.startRace();

    // Cannot add a driver
    assert.throws(() => {
      manager.addDriver(session.id, 'John', 5);
    });

    // Cannot edit a driver
    assert.throws(() => {
      manager.updateDriver(session.id, driver.id, 'Adam', 7);
    });

    // Cannot remove a driver
    assert.throws(() => {
      manager.removeDriver(session.id, driver.id);
    });

    // Cannot delete an active session
    assert.throws(() => {
      manager.removeSession(session.id);
    });

    // Verify that the original data remains unchanged
    assert.equal(session.drivers.length, 1);
    assert.equal(driver.name, originalName);
    assert.equal(driver.carNumber, originalCarNumber);
    assert.equal(manager.getSessionById(session.id), session);
    console.log('PASS: Active session protection');
  } finally {
    manager.stopRaceTimer();
  }
}
function testLapRecording() {
    const raceManager = new RaceManager();
    const session = raceManager.createSession();

    raceManager.addDriver(session.id, 'Alex', 1);
    raceManager.addDriver(session.id, 'John', 2);

    // Cannot record laps before the race starts
    assert.throws(() => raceManager.recordLap(1), /No active race/);

    raceManager.startRace();

    try {
        // Test 1: First crossing starts lap 1
        const car = raceManager.recordLap(1);

        assert.equal(car.currentLap, 1);
        assert.equal(car.fastestLap, null);
        assert.equal(car.lastLapTime, null);
        assert.equal(car.laps.length, 0);

        // Test 2: Complete a 24-second lap
        car.lastCrossingTime = Date.now() - 24000;

        raceManager.recordLap(1);

        assert.equal(car.currentLap, 2);
        assert.equal(car.laps.length, 1);
        assert.ok(car.lastLapTime >= 24000);
        assert.equal(car.fastestLap, car.lastLapTime);

        // Test 3: Complete a faster lap
        car.lastCrossingTime = Date.now() - 21000;

        raceManager.recordLap(1);

        assert.equal(car.currentLap, 3);
        assert.equal(car.laps.length, 2);
        assert.ok(car.laps[1] < car.laps[0]);
        assert.equal(car.fastestLap, car.laps[1]);

        // Test 4: Complete a slower lap
        const previousFastest = car.fastestLap;

        car.lastCrossingTime = Date.now() - 26000;

        raceManager.recordLap(1);

        assert.equal(car.currentLap, 4);
        assert.equal(car.fastestLap, previousFastest);

        // Test 5: Cars are tracked independently
        const secondCar = raceManager.recordLap(2);

        assert.equal(secondCar.currentLap, 1);
        assert.equal(secondCar.fastestLap, null);
        assert.equal(car.currentLap, 4);

        // Test 6: Reject an unregistered car
        assert.throws(() => raceManager.recordLap(8), /Car not found/);

        // Test 7: Allow crossings during Finish mode
        raceManager.finishRace();

        car.lastCrossingTime = Date.now() - 22000;

        raceManager.recordLap(1);

        assert.equal(car.currentLap, 5);
        assert.equal(car.laps.length, 4);

        // Test 8: Reject crossings after the session ends
        raceManager.endSession();

        assert.throws(() => raceManager.recordLap(1), /No active race/);

        console.log('PASS: Lap recording');
    } finally {
        raceManager.stopRaceTimer();
    }
}


testRaceLifecycle();
await testRaceTimer();
testActiveSessionProtection();
testLapRecording();