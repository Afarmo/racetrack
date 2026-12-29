import { socket } from '../shared/socket.js';

const raceFlag = document.getElementById('race-flag');
const fullscreenButton = document.getElementById('fullscreen-button');

function renderRaceFlag(mode) {
  raceFlag.classList.remove('safe', 'hazard', 'danger', 'finish');
  raceFlag.classList.add(mode);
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
  console.log('Disconnected :', reason);
});

socket.on('race:updated', (state) => {
  renderRaceFlag(state.raceMode);
});

socket.connect();
