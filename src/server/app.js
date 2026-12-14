import express from 'express';

const app = express();

app.get('/', (req, res) => {
  res.send('Racetrack');
  console.log('Response Sent');
});

export default app;
