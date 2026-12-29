import { socket } from '../shared/socket.js';
import { connectWithAuth } from '../shared/auth.js';
// Application state
let selectedSessionId = null;
let editingDriverId = null;

//DOM references
const connectionStatus = document.getElementById('connection-status');
const createSession = document.getElementById('create-session');
const sessionList = document.getElementById('session-list');
const sessionTitle = document.getElementById('session-title');
const deleteSession = document.getElementById('delete-session');
const addDriver = document.getElementById('add-driver');
const driverForm = document.getElementById('driver-form');
const driverName = document.getElementById('driver-name');
const carNumber = document.getElementById('car-number');
const driverList = document.getElementById('driver-list');
const feedbackMessage = document.getElementById('feedback-message');

//Helper Functions
function resetSelection() {
  selectedSessionId = null;
  sessionTitle.textContent = 'No session selected';
  deleteSession.disabled = true;
  addDriver.disabled = true;
  driverList.replaceChildren();

  resetDriverForm();
}
function resetDriverForm() {
  editingDriverId = null;
  driverName.value = '';
  carNumber.value = 'auto';
  addDriver.textContent = '+ Add Driver';
}

//Rendering Functions
function renderSessions(sessions) {
  const exists = sessions.some((session) => session.id === selectedSessionId);
  if (selectedSessionId !== null && !exists) {
    resetSelection();
  }
  sessionList.replaceChildren();

  sessions.forEach((session, index) => {
    const button = document.createElement('button');
    const span1 = document.createElement('span');
    span1.textContent = `Race session ${index + 1}`;
    const span2 = document.createElement('span');
    span2.textContent = `${session.drivers.length}/8 Drivers`;
    button.dataset.sessionId = session.id;
    button.classList.add('session-item');
    if (selectedSessionId === session.id) {
      button.classList.add('selected');
      sessionTitle.textContent = span1.textContent;
      renderDrivers(session.drivers);
      renderAvailableCars(session.drivers, editingDriverId);
    }
    button.append(span1, span2);
    button.addEventListener('click', () => {
      if (selectedSessionId !== session.id) {
        resetDriverForm();
      }
      selectedSessionId = button.dataset.sessionId;
      sessionList.querySelectorAll('.session-item').forEach((s) => {
        s.classList.remove('selected');
      });
      button.classList.add('selected');
      sessionTitle.textContent = span1.textContent;
      deleteSession.disabled = false;
      addDriver.disabled = false;
      renderDrivers(session.drivers);
      renderAvailableCars(session.drivers);
    });
    sessionList.append(button);
  });
}

function renderDrivers(drivers) {
  driverList.replaceChildren();

  drivers.forEach((driver) => {
    const driverTr = document.createElement('tr');
    const driverNametd = document.createElement('td');
    driverNametd.textContent = driver.name;
    const carNumbertd = document.createElement('td');
    carNumbertd.textContent = driver.carNumber;
    const ActionTd = document.createElement('td');
    const EditButton = document.createElement('button');
    EditButton.textContent = 'Edit';
    EditButton.addEventListener('click', () => {
      editingDriverId = driver.id;
      driverName.value = driver.name;
      renderAvailableCars(drivers, editingDriverId);
      carNumber.value = String(driver.carNumber);
      addDriver.textContent = 'Save Changes';

      driverName.focus();
    });
    const RemoveButton = document.createElement('button');
    RemoveButton.textContent = 'Remove';
    RemoveButton.addEventListener('click', () => {
      if (selectedSessionId !== null) {
        const obj = {
          sessionId: selectedSessionId,
          driverId: driver.id,
        };
        socket.emit('drivers:remove', obj);
      }
    });
    EditButton.classList.add('edit-driver');
    RemoveButton.classList.add('remove-driver');
    ActionTd.append(EditButton, RemoveButton);
    driverTr.append(driverNametd, carNumbertd, ActionTd);
    driverList.append(driverTr);
  });
}

function renderAvailableCars(drivers, editingDriverId = null) {
  const previousValue = carNumber.value;
  carNumber.replaceChildren();

  const option = document.createElement('option');
  option.value = 'auto';
  option.textContent = 'Auto-select';
  carNumber.append(option);

  const occupiedCars = drivers.filter((d) => d.id !== editingDriverId).map((d) => d.carNumber);

  Array.from({ length: 8 }, (_, index) => index + 1).forEach((number) => {
    if (!occupiedCars.includes(number)) {
      const subOption = document.createElement('option');
      subOption.value = String(number);
      subOption.textContent = `Car ${number}`;
      carNumber.append(subOption);
    }
  });

  const stillAvailable = Array.from(carNumber.options).some(
    (option) => option.value === previousValue,
  );

  carNumber.value = stillAvailable ? previousValue : 'auto';
}
/////////////////

//DOM event Listeners
createSession.addEventListener('click', () => {
  socket.emit('sessions:create');
});

driverForm.addEventListener('submit', (e) => {
  e.preventDefault();
  if (!selectedSessionId) return;

  const theDriverName = driverName.value.trim();
  if (theDriverName === '') return;
  if (editingDriverId !== null) {
    const driverObj = {
      sessionId: selectedSessionId,
      driverId: editingDriverId,
      name: theDriverName,
      carNumber: carNumber.value,
    };

    socket.emit('drivers:update', driverObj, (response) => {
      if (response.success) {
        resetDriverForm();
        feedbackMessage.textContent = '';
      } else {
        feedbackMessage.textContent = response.error;
      }
    });
  } else {
    const driverObj = {
      sessionId: selectedSessionId,
      name: theDriverName,
      carNumber: carNumber.value,
    };

    socket.emit('drivers:add', driverObj, (response) => {
      if (response.success) {
        resetDriverForm();
        feedbackMessage.textContent = '';
      } else {
        feedbackMessage.textContent = response.error;
      }
    });
  }
  driverName.value = '';
});

deleteSession.addEventListener('click', () => {
  if (selectedSessionId) {
    socket.emit('sessions:remove', selectedSessionId);
  }
});
///////////////////////////////////////

//Socket Evenet Listener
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

socket.on('sessions:updated', (sessions) => {
  renderSessions(sessions);
});

socket.on('connect_error', (error) => {
  console.error('Connection error:', error.message);
});

connectWithAuth('receptionist');
