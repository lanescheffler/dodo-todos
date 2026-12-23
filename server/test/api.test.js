const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const app = require('../src/app');

// Uses its own database, which is dropped when the tests finish.
const uri = process.env.TEST_MONGODB_URI || 'mongodb://127.0.0.1:27017/dodo-todos-test';
let server, base;

before(async () => {
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
  await new Promise((done) => (server = app.listen(0, '127.0.0.1', done)));
  base = `http://127.0.0.1:${server.address().port}/api/todos`;
});

after(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
  server.close();
});

async function call(method, path = '', body) {
  const res = await fetch(base + path, {
    method,
    headers: { 'content-type': 'application/json' },
    body: body && JSON.stringify(body),
  });
  return { status: res.status, data: res.status === 204 ? null : await res.json() };
}

test('todo, step, status and comment round trip, then undo a delete', async () => {
  let { status, data: todo } = await call('POST', '', { title: '  Walk the dog ' });
  assert.equal(status, 201);
  assert.equal(todo.title, 'Walk the dog');

  todo = (await call('POST', `/${todo._id}/steps`, { text: 'Leash' })).data;
  const step = `/${todo._id}/steps/${todo.steps[0]._id}`;
  todo = (await call('PATCH', step, { status: 'done' })).data;
  assert.equal(todo.steps[0].status, 'done');

  todo = (await call('POST', `${step}/comments`, { text: 'Cold out' })).data;
  const comment = todo.steps[0].comments[0];
  assert.equal(comment.text, 'Cold out');
  assert.equal((await call('DELETE', `${step}/comments/${comment._id}`)).data.steps[0].comments.length, 0);

  assert.equal((await call('DELETE', `/${todo._id}`)).status, 204);
  const restored = (await call('PUT', `/${todo._id}`, todo)).data;
  assert.equal(restored._id, todo._id);
  assert.equal(restored.createdAt, todo.createdAt);
  assert.equal(restored.steps[0].comments[0].text, 'Cold out');
});

test('rejects bad input', async () => {
  assert.equal((await call('POST', '', { title: '   ' })).status, 400);
  assert.equal((await call('POST', '', { title: { $gt: '' } })).status, 400);
  assert.equal((await call('POST', '', { title: 'x'.repeat(201) })).status, 400);
  assert.equal((await call('DELETE', '/nope')).status, 404);
  const { data } = await call('POST', '', { title: 'A' });
  const todo = (await call('POST', `/${data._id}/steps`, { text: 'B' })).data;
  assert.equal((await call('PATCH', `/${todo._id}/steps/${todo.steps[0]._id}`, { status: 'later' })).status, 400);
});
