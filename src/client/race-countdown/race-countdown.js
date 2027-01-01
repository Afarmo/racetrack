import { socket } from '../shared/socket.js';

const countdown = document.getElementById('countdown');
const fullscreenButton = document.getElementById('fullscreen-button');
let countdownInterval = null;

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

socket.on('connect', () => {
  console.log('Connected: ', socket.id);
});

socket.on('disconnect', (reason) => {
  console.log('Disconnected:', reason);
  stopCountDown();
  countdown.textContent = '--:--';
});

socket.on('race:updated', (state) => {
  console.log('Race state:', state);
  console.log('Deadline:', state.raceDeadline);
  console.log('Remaining time:', state.remainingTime);
  startCountDown(state.raceDeadline);
});

socket.connect();
