import { Injectable } from '@angular/core';

/** Wrapper around Date.now() so tests can control time. */
@Injectable({ providedIn: 'root' })
export class Clock {
  now(): number {
    return Date.now();
  }
}
