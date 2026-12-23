export type Status = 'todo' | 'doing' | 'done';

export interface Comment {
  _id: string;
  text: string;
  createdAt: string;
}

export interface Step {
  _id: string;
  text: string;
  status: Status;
  comments: Comment[];
}

export interface Todo {
  _id: string;
  title: string;
  steps: Step[];
  createdAt: string;
}

export const doneCount = (todo: Todo) => todo.steps.filter((s) => s.status === 'done').length;

/** A todo is done when it has steps and all of them are done. */
export const isDone = (todo: Todo) => todo.steps.length > 0 && doneCount(todo) === todo.steps.length;
