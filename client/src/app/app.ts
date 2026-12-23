import { Component, inject } from '@angular/core';
import { StepItem } from './step-item';
import { TodoList } from './todo-list';
import { Todo, doneCount, isDone } from './todo.model';
import { TodoStore } from './todo.store';

@Component({
  selector: 'app-root',
  imports: [TodoList, StepItem],
  templateUrl: './app.html',
})
export class App {
  readonly store = inject(TodoStore);
  readonly isDone = isDone;
  readonly doneCount = doneCount;

  /** Sends what was typed, and gives it back if saving fails. */
  async submit(field: HTMLInputElement, save: (text: string) => Promise<boolean>) {
    const text = field.value.trim();
    if (!text) return;
    field.value = '';
    if (!(await save(text))) field.value = text;
  }

  addTodo = (title: string) => this.store.addTodo(title);

  async rename(todo: Todo, field: HTMLInputElement) {
    const title = field.value.trim();
    if (!title || !(await this.store.renameTodo(todo._id, title))) field.value = todo.title;
  }
}
