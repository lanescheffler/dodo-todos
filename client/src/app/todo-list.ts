import { Component, inject } from '@angular/core';
import { Todo, doneCount, isDone } from './todo.model';
import { TodoStore } from './todo.store';

@Component({
  selector: 'app-todo-list',
  host: { class: 'list', role: 'navigation', 'aria-label': 'Todos' },
  template: `
    @for (group of store.groups(); track group.label) {
      <h2>{{ group.label }}</h2>
      @for (todo of group.items; track todo._id) {
        <button
          type="button"
          class="card"
          [class.in]="todo._id === store.selected()?._id"
          [class.sel]="todo._id === store.selected()?._id"
          [class.up]="todo._id !== store.selected()?._id"
          [attr.aria-current]="todo._id === store.selected()?._id"
          (click)="store.open(todo._id)"
        >
          <span class="card-top">
            <span class="card-title">{{ todo.title }}</span>
            <span class="card-count">{{ count(todo) }}</span>
          </span>
          <span class="track"><span class="fill" [style.width.%]="percent(todo)"></span></span>
        </button>
      }
    }
  `,
})
export class TodoList {
  readonly store = inject(TodoStore);

  count(todo: Todo) {
    if (isDone(todo)) return '✓ Done';
    return todo.steps.length ? `${doneCount(todo)} of ${todo.steps.length}` : 'No steps';
  }

  percent(todo: Todo) {
    return todo.steps.length ? (doneCount(todo) / todo.steps.length) * 100 : 0;
  }
}
