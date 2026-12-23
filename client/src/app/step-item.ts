import { Component, inject, input, signal } from '@angular/core';
import { Status, Step, Todo } from './todo.model';
import { TodoStore } from './todo.store';

@Component({
  selector: 'app-step-item',
  host: { class: 'step up', role: 'listitem', '[class.is-done]': "step().status === 'done'" },
  template: `
    <span class="mark in" aria-hidden="true">{{ step().status === 'done' ? '✓' : number() }}</span>
    <textarea
      #name
      class="txt"
      rows="1"
      maxlength="300"
      aria-label="Step (edit in place)"
      [value]="step().text"
      (keydown.enter)="$event.preventDefault(); name.blur()"
      (change)="rename(name)"
    ></textarea>

    <div class="seg in" role="group" aria-label="Status">
      @for (option of statuses; track option.value) {
        <button
          type="button"
          [class]="'status-' + option.value"
          [attr.aria-pressed]="step().status === option.value"
          (click)="setStatus(option.value)"
        >
          {{ option.label }}
        </button>
      }
    </div>

    <button
      type="button"
      class="icon comment-toggle"
      [attr.aria-label]="'Comments: ' + step().comments.length"
      [attr.aria-expanded]="open()"
      (click)="open.set(!open())"
    >
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round" aria-hidden="true">
        <path d="M4 5h16v11H10l-5 4v-4H4z" />
      </svg>
      <span>{{ step().comments.length || '' }}</span>
    </button>
    <button type="button" class="icon delete-step" aria-label="Delete step" (click)="remove()">×</button>

    @if (open()) {
      <div class="notes">
        @for (comment of step().comments; track comment._id) {
          <div class="note">
            <span>{{ comment.text }}</span>
            <button type="button" class="icon" aria-label="Delete comment" (click)="removeComment(comment._id)">×</button>
          </div>
        }
        <div class="row">
          <input
            #draft
            class="field in"
            maxlength="1000"
            aria-label="New comment"
            placeholder="Write a comment"
            (keydown.enter)="post(draft)"
          />
          <button type="button" class="primary" (click)="post(draft)">Post</button>
        </div>
      </div>
    }
  `,
})
export class StepItem {
  private store = inject(TodoStore);

  readonly todo = input.required<Todo>();
  readonly step = input.required<Step>();
  readonly number = input.required<number>();
  readonly open = signal(false);

  readonly statuses: { value: Status; label: string }[] = [
    { value: 'todo', label: 'To do' },
    { value: 'doing', label: 'Doing' },
    { value: 'done', label: 'Done' },
  ];

  setStatus(status: Status) {
    this.store.updateStep(this.todo()._id, this.step()._id, { status });
  }

  async rename(field: HTMLTextAreaElement) {
    const text = field.value.trim();
    const ok = text && (await this.store.updateStep(this.todo()._id, this.step()._id, { text }));
    if (!ok) field.value = this.step().text;
  }

  remove() {
    this.store.deleteStep(this.todo(), this.step()._id);
  }

  removeComment(commentId: string) {
    this.store.deleteComment(this.todo(), this.step()._id, commentId);
  }

  async post(field: HTMLInputElement) {
    const text = field.value.trim();
    if (!text) return;
    field.value = '';
    if (!(await this.store.addComment(this.todo()._id, this.step()._id, text))) field.value = text;
  }
}
