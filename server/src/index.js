const mongoose = require('mongoose');
const app = require('./app');

const {
  MONGODB_URI = 'mongodb://127.0.0.1:27017/dodo-todos',
  PORT = 3000,
  HOST = '127.0.0.1', // there is no sign-in yet, so stay on this computer by default
} = process.env;

mongoose
  .connect(MONGODB_URI, { serverSelectionTimeoutMS: 5000 })
  .then(() => app.listen(PORT, HOST, (err) => {
    if (err) throw err;
    console.log(`Dodo Todos API on http://localhost:${PORT}`);
  }))
  .catch((err) => {
    console.error(`Could not start: ${err.message}`);
    process.exit(1);
  });
