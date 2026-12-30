class Car {
  constructor(number, driverId) {
    this.number = number;
    this.driverId = driverId;

    this.currentLap = 0;
    this.fastestLap = null;
    this.lastLapTime = null;
    this.laps = [];

    this.lastCrossingTime = null;
  }
}

export default Car;
