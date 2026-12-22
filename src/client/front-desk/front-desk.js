import { socket } from '../shared/socket.js';
//const socket = io()
// const form = document.createElement("form")
// const input = document.createElement('textarea')
// const submit = document.createElement("button")
// submit.textContent = "submit"
// const messages = document.createElement('ul')
// form.append(input, submit)
// document.body.append(form, messages)
// form.addEventListener("submit", (e) =>{
//   e.preventDefault()
//   if (input.value){
//     socket.emit("event emit", input.value)
//     input.value=''
//   }
// })
// socket.on('event recieved', (msg) => {
//     const item = document.createElement('li');
//     item.textContent = msg;
//     messages.appendChild(item);
//     window.scrollTo(0, document.body.scrollHeight);
//   });


let selectedSessionId = null;

const connectionStatus = document.getElementById("connection-status");
const createSession = document.getElementById("create-session");
const sessionList = document.getElementById("session-list");
const sessionTitle = document.getElementById("session-title");
const deleteSession = document.getElementById("delete-session");
const addDriver = document.getElementById("add-driver");

const driverForm = document.getElementById("driver-form");
const driverName = document.getElementById("driver-name");
const carNumber = document.getElementById("car-number");
const driverList = document.getElementById("driver-list");
const feedbackMessage = document.getElementById("feedback-message");


socket.on('connect', () => {
   console.log('Connected:', socket.id);
    connectionStatus.style.color = "var(--green)";
    connectionStatus.textContent = "Connected";
});

socket.on('disconnect', () => {
  console.log('Disconnected');
    connectionStatus.style.color = "var(--red)";
    connectionStatus.textContent = "Disconnected";
});

createSession.addEventListener("click", () => {
    socket.emit("sessions:create");
});

driverForm.addEventListener("submit", (e)=>{
    e.preventDefault();
    if(!selectedSessionId) return

    const theDriverName = driverName.value.trim()
    if (theDriverName === '') return

    const driverObj = {
        sessionId : selectedSessionId,
        name:theDriverName,
        carNumber : carNumber.value,
    }
    socket.emit("drivers:add", driverObj)
})



socket.on("sessions:updated", (sessions) => {
    renderSessions(sessions);
});
function renderSessions(sessions) {
    const exists = sessions.some(session => session.id === selectedSessionId);
    if (selectedSessionId !== null && !exists) {
        resetSelection();
    }
    sessionList.replaceChildren()

    sessions.forEach((session, index) => {
        const button = document.createElement("button")
        const span1 = document.createElement("span")
        span1.textContent = `Race session ${index+1}`
        const span2 = document.createElement("span")
        span2.textContent = `${session.drivers.length}/8 Drivers`
        button.dataset.sessionId = session.id;
        button.classList.add("session-item");
         if (selectedSessionId === session.id){
             button.classList.add("selected");
             sessionTitle.textContent = span1.textContent
             renderDrivers(session.drivers);
        }
        button.append(span1, span2)
        button.addEventListener("click", () => {
   
            selectedSessionId = button.dataset.sessionId 
            sessionList.querySelectorAll(".session-item").forEach((s) => {
                s.classList.remove("selected")
             });
            button.classList.add("selected")
            sessionTitle.textContent = span1.textContent;
            deleteSession.disabled =false
            addDriver.disabled = false
            renderDrivers(session.drivers)
        });
        sessionList.append(button)
    });    
}
deleteSession.addEventListener("click", () => {
    if (selectedSessionId){
        socket.emit("sessions:remove", (selectedSessionId))
    }
});

function resetSelection() {
    selectedSessionId = null;
    sessionTitle.textContent = "No session selected";
    deleteSession.disabled = true;
    addDriver.disabled = true;
    driverList.replaceChildren();
}

function renderDrivers(drivers) {
    driverList.replaceChildren();

    drivers.forEach((driver) => {
        // Create a tr element
        const driverTr = document.createElement("tr")
        // Create a td for the driver's name
        const driverNametd = document.createElement("td")
        driverNametd.textContent = driver.name
        // Create a td for the car number
        const carNumbertd = document.createElement("td")
        carNumbertd.textContent = driver.carNumber
      // Create a td for the actions
        const ActionTd = document.createElement("td")
        // Create Edit and Remove buttons
        const EditButton = document.createElement("button")
        EditButton.textContent = "Edit"
        const RemoveButton = document.createElement("button")
        RemoveButton.textContent = "Remove"
        // Append everything together
        ActionTd.append(EditButton, RemoveButton)
        driverTr.append(driverNametd, carNumbertd, ActionTd)
        driverList.append(driverTr)
    });
}



socket.connect();