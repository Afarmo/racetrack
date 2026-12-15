class Driver {
    constructor(name, carNumber) {
        this.id = crypto.randomUUID();
        this.name = name;
        this.carNumber = carNumber;
    }
}

export default Driver;