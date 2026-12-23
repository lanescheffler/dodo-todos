import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { Status, Todo, isDone } from './todo.model';

const API = '/api/todos';

@Injectable({ providedIn: 'root' })
export class TodoStore {
  private http = inject(HttpClient);
  private queue: Promise<unknown> = Promise.resolve();

  readonly todos = signal<Todo[]>([]);
  readonly loading = signal(true);
  readonly error = signal('');
  /** The todo as it was before the last delete, so it can be put back. */
  readonly undoable = signal<Todo | null>(null);

  private readonly selectedId = signal('');
  readonly selected = computed(
    () => this.todos().find((t) => t._id === this.selectedId()) ?? this.todos()[0],
  );
  /** Phones show either the list or the open todo. */
  readonly detailOpen = signal(false);

  readonly groups = computed(() =>
    [
      { label: 'To do', items: this.todos().filter((t) => !isDone(t)) },
      { label: 'Done', items: this.todos().filter(isDone) },
    ].filter((g) => g.items.length),
  );

  constructor() {
    this.load();
  }

  load() {
    return this.run(async () => {
      this.todos.set(await firstValueFrom(this.http.get<Todo[]>(API)));
    }).then((ok) => {
      this.loading.set(false);
      return ok;
    });
  }

  open(id: string) {
    this.selectedId.set(id);
    this.detailOpen.set(true);
  }

  addTodo(title: string) {
    return this.run(async () => {
      const todo = await firstValueFrom(this.http.post<Todo>(API, { title }));
      this.todos.update((list) => [todo, ...list]);
      this.undoable.set(null);
      this.open(todo._id);
    });
  }

  renameTodo(id: string, title: string) {
    return this.save(() => this.http.patch<Todo>(`${API}/${id}`, { title }));
  }

  deleteTodo(todo: Todo) {
    return this.run(async () => {
      await firstValueFrom(this.http.delete(`${API}/${todo._id}`));
      this.todos.update((list) => list.filter((t) => t._id !== todo._id));
      this.undoable.set(todo);
      this.detailOpen.set(false);
    });
  }

  addStep(todoId: string, text: string) {
    return this.save(() => this.http.post<Todo>(`${API}/${todoId}/steps`, { text }));
  }

  updateStep(todoId: string, stepId: string, change: { text?: string; status?: Status }) {
    return this.save(() => this.http.patch<Todo>(`${API}/${todoId}/steps/${stepId}`, change));
  }

  deleteStep(before: Todo, stepId: string) {
    return this.save(() => this.http.delete<Todo>(`${API}/${before._id}/steps/${stepId}`), before);
  }

  addComment(todoId: string, stepId: string, text: string) {
    return this.save(() =>
      this.http.post<Todo>(`${API}/${todoId}/steps/${stepId}/comments`, { text }),
    );
  }

  deleteComment(before: Todo, stepId: string, commentId: string) {
    const url = `${API}/${before._id}/steps/${stepId}/comments/${commentId}`;
    return this.save(() => this.http.delete<Todo>(url), before);
  }

  undo() {
    const before = this.undoable();
    if (!before) return Promise.resolve(false);
    return this.run(async () => {
      const restored = await firstValueFrom(this.http.put<Todo>(`${API}/${before._id}`, before));
      this.todos.update((list) =>
        [restored, ...list.filter((t) => t._id !== restored._id)].sort((a, b) =>
          b.createdAt.localeCompare(a.createdAt),
        ),
      );
      this.undoable.set(null);
      this.selectedId.set(restored._id);
    });
  }

  private save(request: () => ReturnType<HttpClient['get']>, before: Todo | null = null) {
    return this.run(async () => {
      const saved = (await firstValueFrom(request())) as Todo;
      this.todos.update((list) => list.map((t) => (t._id === saved._id ? saved : t)));
      // Any newer change clears Undo, so it can never overwrite later work.
      this.undoable.set(before);
    });
  }

  /** Runs one request at a time, so quick clicks are saved in order. */
  private run(work: () => Promise<void>): Promise<boolean> {
    const result = this.queue.then(async () => {
      try {
        await work();
        this.error.set('');
        return true;
      } catch (e) {
        const message = e instanceof HttpErrorResponse ? e.error?.error : '';
        this.error.set(message || 'Could not reach the server. Your last change was not saved.');
        return false;
      }
    });
    this.queue = result;
    return result;
  }
}
