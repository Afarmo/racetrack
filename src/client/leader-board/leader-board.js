import { socket } from '../shared/socket.js';

const connectionStatus = document.getElementById('connection-status');
const countdown = document.getElementById('countdown');
const raceFlag = document.getElementById('race-flag');
const raceMode = document.getElementById('race-mode');
const statusMessage = document.getElementById('status-message');
const leaderboardTable = document.getElementById('leaderboard-table');
const driverList = document.getElementById('driver-list');
const fullscreenButton = document.getElementById('fullscreen-button');

let countdownInterval = null;

fullscreenButton.addEventListener('click', async () => {
  try {
    if (!document.fullscreenElement) {
      await document.documentElement.requestFullscreen();
    } else {
      await document.exitFullscreen();
    }
  } catch (error) {
    console.error('Fullscreen error:', error);
  }
});

document.addEventListener('fullscreenchange', () => {
  fullscreenButton.textContent = document.fullscreenElement ? 'Exit Fullscreen' : '⛶ Fullscreen';
});

function formatLapTime(milliseconds) {
  if (milliseconds === null) return '--:--.---';

  const minutes = String(Math.floor(milliseconds / 60000)).padStart(2, '0');
  const seconds = String(Math.floor((milliseconds % 60000) / 1000)).padStart(2, '0');
  const ms = String(milliseconds % 1000).padStart(3, '0');

  return `${minutes}:${seconds}.${ms}`;
}

function sortCars(cars) {
  const carsCopy = [...cars];

  return carsCopy.sort((a, b) => {
    const timeA = a.fastestLap ?? Infinity;
    const timeB = b.fastestLap ?? Infinity;

    return timeA - timeB;
  });
}

function renderLeaderboard(session) {
  driverList.replaceChildren();

  if (!session) {
    leaderboardTable.hidden = true;
    statusMessage.hidden = false;
    return;
  }

  const cars = sortCars(session.cars);

  cars.forEach((car, index) => {
    const driver = session.drivers.find((driver) => driver.id === car.driverId);

    const tableRow = document.createElement('tr');

    const positionTd = document.createElement('td');
    positionTd.textContent = index + 1;

    const carNumberTd = document.createElement('td');
    carNumberTd.textContent = car.number;

    const driverNameTd = document.createElement('td');
    driverNameTd.textContent = driver?.name ?? 'Unknown';

    const fastestLapTd = document.createElement('td');
    fastestLapTd.textContent = formatLapTime(car.fastestLap);
    fastestLapTd.classList.add('lap-time');

    const currentLapTd = document.createElement('td');
    currentLapTd.textContent = car.currentLap;

    if (index === 0 && car.fastestLap !== null) {
      fastestLapTd.classList.add('fastest-driver');
      positionTd.classList.add('fastest-driver');
    }

    tableRow.append(positionTd, carNumberTd, driverNameTd, fastestLapTd, currentLapTd);

    driverList.append(tableRow);
  });

  leaderboardTable.hidden = false;
  statusMessage.hidden = true;
}

function renderRaceFlag(mode) {
  raceFlag.classList.remove('safe', 'hazard', 'danger', 'finish');
  raceFlag.classList.add(mode);
  raceMode.textContent = mode.toUpperCase();
}

function formatTime(seconds) {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;

  return `${String(minutes).padStart(2, '0')}:${String(remainingSeconds).padStart(2, '0')}`;
}

function getRemainingTime(deadline) {
  if (deadline === null) return 0;

  const remainingTime = (deadline - Date.now()) / 1000;
  const rounded = Math.ceil(remainingTime);

  return Math.max(0, rounded);
}

function stopCountDown() {
  clearInterval(countdownInterval);
  countdownInterval = null;
}

function startCountDown(deadline) {
  stopCountDown();

  if (deadline === null) {
    renderCountDown(0);
    return;
  }

  function updateCountdown() {
    const remaining = getRemainingTime(deadline);
    console.log('Calculated remaining:', remaining);
    renderCountDown(remaining);

    if (remaining === 0) {
      stopCountDown();
    }
  }

  countdownInterval = setInterval(updateCountdown, 100);

  updateCountdown();
}

function renderCountDown(seconds) {
  countdown.textContent = formatTime(seconds);
}

function renderRaceState(state) {
  renderLeaderboard(state.leaderboardSession);
  renderRaceFlag(state.raceMode);
  startCountDown(state.raceDeadline);
}

socket.on('race:updated', renderRaceState);

socket.on('connect', () => {
  console.log('Connected:', socket.id);
  connectionStatus.style.color = 'var(--green)';
  connectionStatus.textContent = 'Connected';
});

socket.on('disconnect', (reason) => {
  console.log('Disconnected:', reason);
  connectionStatus.style.color = 'var(--red)';
  connectionStatus.textContent = 'Disconnected';
});

socket.connect();
