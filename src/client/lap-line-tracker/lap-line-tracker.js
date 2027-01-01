import { socket } from '../shared/socket.js';
import { connectWithAuth } from '../shared/auth.js';

const connectionStatus = document.getElementById('connection-status');
const statusMessage = document.getElementById('status-message');
const carButtons = document.getElementById('car-buttons');

let activeSessionId = null;

function renderCarButtons(cars) {
  carButtons.replaceChildren();

  const count = cars.length;

  carButtons.style.setProperty('--columns', Math.max(1, Math.ceil(count / 2)));

  carButtons.style.setProperty('--portrait-columns', Math.min(2, Math.max(1, count)));
  cars.forEach((car) => {
    const button = document.createElement('button');
    button.classList.add('car-button');
    button.textContent = String(car.number);
    button.addEventListener('click', () => {
      recordLap(car.number);
    });
    carButtons.append(button);
  });
}

function recordLap(carNumber) {
  if (!socket.connected || activeSessionId === null) return;

  socket.emit('laps:record', carNumber, (response) => {
    if (!response.success) {
      console.error(response.error);
    }
  });
}

function renderRaceState(state) {
  const session = state.activeSession;

  if (!session) {
    activeSessionId = null;

    carButtons.replaceChildren();
    carButtons.hidden = true;

    statusMessage.hidden = false;
    statusMessage.textContent = state.leaderboardSession
      ? 'Race session ended. Waiting for the next race.'
      : 'Waiting for a race session';

    return;
  }

  if (activeSessionId !== session.id) {
    activeSessionId = session.id;
    renderCarButtons(session.cars);
  }

  statusMessage.hidden = true;
  carButtons.hidden = false;
}

socket.on('race:updated', renderRaceState);

socket.on('connect', () => {
  connectionStatus.textContent = 'Connected';
  connectionStatus.classList.remove('disconnected');
  connectionStatus.classList.add('connected');
});

socket.on('disconnect', () => {
  connectionStatus.textContent = 'Disconnected';
  connectionStatus.classList.remove('connected');
  connectionStatus.classList.add('disconnected');

  activeSessionId = null;

  carButtons.hidden = true;
  statusMessage.hidden = false;
  statusMessage.textContent = 'Connection lost';
});

connectWithAuth('observer');
