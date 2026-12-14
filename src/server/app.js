import express from 'express';
import { join } from 'node:path';

const app = express();

const clientDir = join(import.meta.dirname, '../client');
app.use(express.static(clientDir));

app.get('/', (req, res) => {
  res.send('Racetrack');
});

app.get('/race-track', (req, res) => {
  res.send('Racetrack');
});

export default app;
