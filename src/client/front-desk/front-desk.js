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




const connectionStatus = document.getElementById("connection-status");
const createSession = document.getElementById("create-session");
const sessionList = document.getElementById("session-list");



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

socket.on("sessions:updated", (sessions) => {
    renderSessions(sessions);
});
function renderSessions(sessions) {
    
    sessionList.replaceChildren()

    sessions.forEach((session, index) => {
        const button = document.createElement("button")
        const span1 = document.createElement("span")
        span1.textContent = `Race session ${index+1}`
        const span2 = document.createElement("span")
        span2.textContent = `${session.drivers.length}/8 Drivers`
        button.dataset.sessionId = session.id;
        button.classList.add("session-item");
        button.append(span1, span2)
        
        sessionList.append(button)
    });
}

socket.connect();