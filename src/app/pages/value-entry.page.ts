import { Component, computed, inject, input, signal } from '@angular/core';
import { Router } from '@angular/router';
import { ActionStore } from '../core/action-store.service';
import { IconComponent } from '../components/icon.component';
import { KeypadComponent } from '../components/keypad.component';

@Component({
  selector: 'app-value-entry-page',
  standalone: true,
  imports: [IconComponent, KeypadComponent],
  template: `@if (action(); as a) {
      <header>
        <app-icon [name]="a.icon" />
        <div>
          <div class="sub">Log a value</div>
          <h1>{{ a.name }}</h1>
        </div>
      </header>
      <div class="display">
        <div class="num" aria-live="polite">{{ text() || '0' }}</div>
        <div class="unit">{{ a.unit }}</div>
        @if (previous() !== undefined) {
          <div class="sub">Last value {{ previous() }}</div>
        }
      </div>
      <app-keypad [(text)]="text" />
      <button type="button" class="save" [disabled]="!valid()" (click)="save()">
        Save
      </button>
    } @else {
      <p class="sub">This action no longer exists.</p>
    }`,
  styles: [
    `
      :host {
        display: block;
        padding: 24px 20px;
      }
      header {
        display: flex;
        gap: 12px;
        align-items: center;
      }
      h1 {
        margin: 0;
        font-size: 26px;
      }
      .sub {
        font-size: 13px;
        color: #5b6670;
      }
      .display {
        text-align: center;
        padding: 28px 0;
      }
      .num {
        font-size: 84px;
        font-weight: 800;
        line-height: 1;
      }
      .unit {
        font-size: 18px;
        font-weight: 700;
        color: #5b6670;
      }
      .save {
        width: 100%;
        height: 58px;
        margin-top: 20px;
        border-radius: 16px;
        border: 0;
        background: #2f6b55;
        color: #fff;
        font: 800 18px inherit;
        cursor: pointer;
      }
      .save:disabled {
        opacity: 0.4;
        cursor: default;
      }
    `,
  ],
})
export class ValueEntryPage {
  /** Route parameter `:id`, bound through withComponentInputBinding(). */
  readonly id = input.required<string>();

  private readonly store = inject(ActionStore);
  private readonly router = inject(Router);

  protected readonly text = signal('');
  protected readonly action = computed(() => this.store.actionById(this.id()));
  protected readonly previous = computed(
    () => this.store.lastLog(this.id())?.value,
  );
  protected readonly valid = computed(() => /^\d+(\.\d+)?$/.test(this.text()));

  async save(): Promise<void> {
    if (!this.valid()) return;
    await this.store.log(this.id(), parseFloat(this.text()));
    await this.router.navigateByUrl('/');
  }
}
