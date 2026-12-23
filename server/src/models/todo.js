const { Schema, model } = require('mongoose');

const STATUSES = ['todo', 'doing', 'done'];
const text = (max) => ({ type: String, required: true, trim: true, maxlength: max });

const commentSchema = new Schema({
  text: text(1000),
  createdAt: { type: Date, default: Date.now },
});

const stepSchema = new Schema({
  text: text(300),
  status: { type: String, enum: STATUSES, default: 'todo' },
  comments: [commentSchema],
});

// A todo owns its steps, and a step owns its comments, so one read returns everything.
const todoSchema = new Schema({
  title: text(200),
  steps: [stepSchema],
  createdAt: { type: Date, default: Date.now },
});

module.exports = model('Todo', todoSchema);
