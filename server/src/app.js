const path = require('node:path');
const fs = require('node:fs');
const express = require('express');
const todos = require('./routes/todos');

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '200kb' }));
app.use('/api/todos', todos);
app.use('/api', (req, res) => res.status(404).json({ error: 'Not found' }));

// In production Express also serves the built Angular app.
const dist = path.join(__dirname, '../../client/dist/client/browser');
if (fs.existsSync(dist)) app.use(express.static(dist));

app.use((err, req, res, next) => {
  const status = err.status ?? (['ValidationError', 'CastError'].includes(err.name) ? 400 : 500);
  if (status === 500) console.error(err);
  res.status(status).json({ error: status === 500 ? 'Something went wrong' : err.message });
});

module.exports = app;
