const { Router } = require('express');
const { isValidObjectId } = require('mongoose');
const Todo = require('../models/todo');

const router = Router();

const fail = (status, message) => Object.assign(new Error(message), { status });

// Only accept real strings, so objects like {"$gt": ""} never reach the database.
function str(value, name) {
  if (typeof value !== 'string' || !value.trim()) throw fail(400, `${name} is required`);
  return value;
}

router.param('id', (req, res, next, id) => (isValidObjectId(id) ? next() : next(fail(404, 'Todo not found'))));

async function findTodo(id) {
  const todo = await Todo.findById(id);
  if (!todo) throw fail(404, 'Todo not found');
  return todo;
}

function findSub(list, id, name) {
  const item = isValidObjectId(id) ? list.id(id) : null;
  if (!item) throw fail(404, `${name} not found`);
  return item;
}

router.get('/', async (req, res) => {
  res.json(await Todo.find().sort({ createdAt: -1 }));
});

router.post('/', async (req, res) => {
  res.status(201).json(await Todo.create({ title: str(req.body?.title, 'title') }));
});

router.patch('/:id', async (req, res) => {
  const todo = await findTodo(req.params.id);
  todo.title = str(req.body?.title, 'title');
  res.json(await todo.save());
});

// Puts a whole todo back. Used by Undo.
router.put('/:id', async (req, res) => {
  const { title, steps, createdAt } = req.body ?? {};
  str(title, 'title');
  if (!Array.isArray(steps)) throw fail(400, 'steps must be a list');
  const todo = (await Todo.findById(req.params.id)) ?? new Todo({ _id: req.params.id });
  todo.set({ title, steps, createdAt });
  res.json(await todo.save());
});

router.delete('/:id', async (req, res) => {
  await (await findTodo(req.params.id)).deleteOne();
  res.status(204).end();
});

router.post('/:id/steps', async (req, res) => {
  const todo = await findTodo(req.params.id);
  todo.steps.push({ text: str(req.body?.text, 'text') });
  res.status(201).json(await todo.save());
});

router.patch('/:id/steps/:stepId', async (req, res) => {
  const todo = await findTodo(req.params.id);
  const step = findSub(todo.steps, req.params.stepId, 'Step');
  const { text, status } = req.body ?? {};
  if (text !== undefined) step.text = str(text, 'text');
  if (status !== undefined) step.status = str(status, 'status');
  res.json(await todo.save());
});

router.delete('/:id/steps/:stepId', async (req, res) => {
  const todo = await findTodo(req.params.id);
  findSub(todo.steps, req.params.stepId, 'Step').deleteOne();
  res.json(await todo.save());
});

router.post('/:id/steps/:stepId/comments', async (req, res) => {
  const todo = await findTodo(req.params.id);
  findSub(todo.steps, req.params.stepId, 'Step').comments.push({ text: str(req.body?.text, 'text') });
  res.status(201).json(await todo.save());
});

router.delete('/:id/steps/:stepId/comments/:commentId', async (req, res) => {
  const todo = await findTodo(req.params.id);
  const step = findSub(todo.steps, req.params.stepId, 'Step');
  findSub(step.comments, req.params.commentId, 'Comment').deleteOne();
  res.json(await todo.save());
});

module.exports = router;
