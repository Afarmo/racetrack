import { socket } from './socket.js';

export function connectWithAuth(role) {
    function requestAccessKey() {
        const accessKey = window.prompt("Enter your access key:");

        if (accessKey === null) return;

        socket.auth = {
            role,
            accessKey
        };

        socket.connect();
    }

    socket.on("connect_error", (error) => {
        if (error.message === "Incorrect access key") {
            window.alert(error.message);
            requestAccessKey();
        } else {
            console.error(error.message);
        }
    });

    requestAccessKey();
}