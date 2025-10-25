const express = require('express');
const apiRoutes = require('./api/routes');
const app = express();

app.use(express.json());

app.get('/', (req, res) => {
  res.send('Kelp CSV Processor is running. POST to /api/upload to start.');
});

app.use('/api', apiRoutes);

app.use((req, res) => {
  res.status(404).send('Not Found');
});

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).send('Something broke!');
});

module.exports = app;