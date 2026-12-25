import { createServer } from 'node:http';
import app from './server/app.js';
import { initSocket } from './socket/index.js';
import { config } from './server/config.js';


const server = createServer(app);

initSocket(server);

server.listen(config.port, () => {
  console.log(`Server listening on http://localhost:${config.port}`);
  console.log(`Mode: ${config.isDev ? 'Development' : 'Production'}`);
  console.log(`Race duration: ${config.raceDuration}s`);
});
