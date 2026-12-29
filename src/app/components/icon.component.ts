import { Component, computed, input } from '@angular/core';
import { ICONS, IconName } from '../shared/icons';

@Component({
  selector: 'app-icon',
  standalone: true,
  template: `<span class="ic" [style.background]="def().bg"
    ><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" [attr.stroke]="def().fg"><path [attr.d]="def().path" /></svg
  ></span>`,
  styles: [`.ic{width:44px;height:44px;border-radius:14px;display:flex;align-items:center;justify-content:center}`],
})
export class IconComponent {
  readonly name = input.required<IconName>();
  protected readonly def = computed(() => ICONS[this.name()]);
}
