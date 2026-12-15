class RaceSession {
    constructor(id) {
        this.id = id;
        this.status = "upcoming";
        this.raceMode = "danger";

        this.drivers = [];
        this.cars = [];

        this.startTime = null;
        this.endTime = null;
    }
}

export default RaceSession;