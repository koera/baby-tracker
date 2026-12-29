import { Component, computed, inject, input } from '@angular/core';
import { Router } from '@angular/router';
import { ActionStore } from '../core/action-store.service';
import { NewAction } from '../core/models';
import { ActionFormComponent } from '../components/action-form.component';

@Component({
  selector: 'app-actions-page',
  standalone: true,
  imports: [ActionFormComponent],
  template: `<h1>{{ id() ? 'Edit action' : 'New action' }}</h1>
    @if (action(); as a) {
    <app-action-form [action]="a" (saved)="onSaved($event)" />
    } @else if (!id()) {
    <app-action-form (saved)="onSaved($event)" />
    } @else {
    <p>This action no longer exists.</p>
    }`,
  styles: [
    /* keep your existing styles */
  ],
})
export class ActionsPage {
  readonly id = input<string>();
  private readonly store = inject(ActionStore);
  private readonly router = inject(Router);
  protected readonly action = computed(() => {
    const id = this.id();
    return id ? this.store.actionById(id) : undefined;
  });

  async onSaved(input: NewAction): Promise<void> {
    const id = this.id();
    if (id) await this.store.updateAction(id, input);
    else await this.store.addAction(input);
    await this.router.navigateByUrl('/');
  }
}
