import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-tab-bar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  template: `<nav aria-label="Main">
    <a routerLink="/" routerLinkActive="on" [routerLinkActiveOptions]="{ exact: true }">Today</a>
    <a routerLink="/stats" routerLinkActive="on">Statistics</a>
    <a routerLink="/actions" routerLinkActive="on">Actions</a>
  </nav>`,
  styles: [`nav{display:flex;box-sizing:border-box;height:calc(72px + env(safe-area-inset-bottom));padding-bottom:env(safe-area-inset-bottom);border-top:1px solid #EDE5DA;background:#fff}
    a{flex:1;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:14px;color:#5B6670;text-decoration:none}
    a.on{color:#2F6B55;box-shadow:inset 0 3px 0 #2F6B55}`],
})
export class TabBarComponent {}
