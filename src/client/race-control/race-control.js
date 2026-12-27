import { socket } from '../shared/socket.js';
import { connectWithAuth } from '../shared/auth.js';

// Application state
let raceState = null;
let countdownInterval = null;

// DOM references
const connectionStatus = document.getElementById('connection-status');
const sessionTitle = document.getElementById('session-title');
const sessionStatus = document.getElementById('session-status');
const emptyMessage = document.getElementById('empty-message');
const driverTable = document.getElementById('driver-table');
const driverList = document.getElementById('driver-list');

const raceMode = document.getElementById('race-mode');
const raceTimer = document.getElementById('race-timer');

const startRace = document.getElementById('start-race');
const modeControls = document.getElementById('mode-controls');
const modeButtons = document.querySelectorAll('.mode-button');

const finishControls = document.getElementById('finish-controls');
const endSession = document.getElementById('end-session');
const feedbackMessage = document.getElementById('feedback-message');


function renderDrivers(drivers) {
    driverList.replaceChildren();

    drivers.forEach((driver) => {
        const tr = document.createElement('tr');

        const nameTd = document.createElement('td');
        nameTd.textContent = driver.name;

        const carTd = document.createElement('td');
        carTd.textContent = driver.carNumber;

        tr.append(nameTd, carTd);
        driverList.append(tr);
    });
}

function renderSession(state) {
    const session = state.activeSession ?? state.nextSession;

    sessionTitle.textContent = state.activeSession
        ? 'Current Race'
        : 'Next Race';

    sessionStatus.textContent = state.activeSession
        ? state.raceMode === 'finish'
            ? 'Finished'
            : 'Active'
        : 'Waiting';

    if (!session) {
        emptyMessage.hidden = false;
        emptyMessage.textContent = 'No upcoming race sessions';

        driverTable.hidden = true;
        driverList.replaceChildren();

        return;
    }

    emptyMessage.hidden = true;
    driverTable.hidden = false;

    renderDrivers(session.drivers);
}


function renderRaceMode(mode) {
    raceMode.classList.remove(
        'safe',
        'hazard',
        'danger',
        'finish'
    );

    raceMode.classList.add(mode);
    raceMode.textContent = mode.toUpperCase();
}


function renderControls(state) {
    const isActive = state.activeSession !== null;
    const isFinished = isActive && state.raceMode === 'finish';

    startRace.hidden = isActive;

    startRace.disabled =
        !socket.connected || !state.nextSession;

    modeControls.hidden = !isActive || isFinished;

    finishControls.hidden = !isFinished;

    raceTimer.hidden = !isActive;

    modeButtons.forEach((button) => {
        button.disabled = !socket.connected;
    });

    endSession.disabled = !socket.connected;
}

function formatTime(seconds) {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;

    return `${String(minutes).padStart(2, '0')}:${String(
        remainingSeconds
    ).padStart(2, '0')}`;
}

function stopCountdown() {
    clearInterval(countdownInterval);
    countdownInterval = null;
}

function renderCountdown(deadline) {
    stopCountdown();

    if (deadline === null) {
        raceTimer.textContent = '00:00';
        return;
    }

    function updateCountdown() {
        const remaining = Math.max(
            0,
            Math.ceil((deadline - Date.now()) / 1000)
        );

        raceTimer.textContent = formatTime(remaining);

        if (remaining === 0) {
            stopCountdown();
        }
    }

    countdownInterval = setInterval(updateCountdown, 100);
    updateCountdown();
}

function renderRaceState(state) {
    raceState = state;

    renderSession(state);
    renderRaceMode(state.raceMode);
    renderControls(state);
    renderCountdown(state.raceDeadline);
}

function handleResponse(response) {
    if (response.success) {
        feedbackMessage.textContent = '';
    } else {
        feedbackMessage.textContent = response.error;
    }
}

startRace.addEventListener('click', () => {
    if (!socket.connected) return;

    socket.emit('race:start', handleResponse);
});

modeButtons.forEach((button) => {
    button.addEventListener('click', () => {
        if (!socket.connected) return;

        const mode = button.dataset.mode;

        socket.emit('race:mode', mode, handleResponse);
    });
});

endSession.addEventListener('click', () => {
    if (!socket.connected) return;

    socket.emit('race:end', handleResponse);
});

socket.on('connect', () => {
    console.log('Connected:', socket.id);

    connectionStatus.style.color = 'var(--green)';
    connectionStatus.textContent = 'Connected';
});

socket.on('disconnect', (reason) => {
    console.log('Disconnected:', reason);

    connectionStatus.style.color = 'var(--red)';
    connectionStatus.textContent = 'Disconnected';

    startRace.disabled = true;
    endSession.disabled = true;

    modeButtons.forEach((button) => {
        button.disabled = true;
    });

    stopCountdown();
    raceTimer.textContent = '--:--';
});

socket.on('race:updated', (state) => {
    console.log('Race state:', state);

    renderRaceState(state);
});

socket.on('connect_error', (error) => {
    console.error('Connection error:', error.message);
});

connectWithAuth('safety');