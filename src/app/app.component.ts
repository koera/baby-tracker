import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { TabBarComponent } from './components/tab-bar.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, TabBarComponent],
  template: `<main><router-outlet /></main><app-tab-bar />`,
  styles: [`:host{display:flex;flex-direction:column;height:100dvh;box-sizing:border-box;padding-top:env(safe-area-inset-top)}
  main{flex:1;min-height:0;overflow-y:auto}`],
})
export class AppComponent {}
