import { config } from '../server/config.js';

export function authenticateSocket(socket, next) {
    const { role = "public", accessKey } = socket.handshake.auth;

    // Allow public displays without an access key
    if (role === "public") {
        socket.data.role = "public";
        return next();
    }

    // Validate the employee role
    if (typeof role !== "string" || !Object.hasOwn(config.accessKeys, role)) {
        return next(new Error("Invalid role"));
    }

    // Retrieve the expected access key
    const expectedKey = config.accessKeys[role];

    // Reject incorrect access keys after 500ms
    if (accessKey !== expectedKey) {
        return setTimeout(() => {
            next(new Error("Incorrect access key"));
        }, 500);
    }

    // Store the authenticated role
    socket.data.role = role;

    // Accept the connection
    next();
}