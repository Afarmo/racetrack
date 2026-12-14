import { createServer } from 'node:http';
import app from './server/app.js';
import { initSocket } from './socket/index.js';

const server = createServer(app);
const port = Number(process.env.PORT) || 3000;

initSocket(server);

server.listen(port, () => {
  console.log(`Server listening on http://localhost:${port}`);
});
