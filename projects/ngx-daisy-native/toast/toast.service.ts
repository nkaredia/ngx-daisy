import { DestroyRef, Injectable, inject, signal } from '@angular/core';

export interface DsyToastAccessibility {
  readonly announcements: 'original' | 'polite' | 'off';
  readonly persistent: boolean;
}

export interface DsyToastOptions {
  readonly color?: 'info' | 'success' | 'warning' | 'error';
  /** Optional time in milliseconds. By default, a toast waits for dismissal. */
  readonly duration?: number;
  readonly announcement?: 'polite' | 'assertive' | 'off';
}

export interface DsyToastMessage extends DsyToastOptions {
  readonly id: number;
  readonly text: string;
}

interface ToastTimer {
  timer?: ReturnType<typeof setTimeout>;
  remaining: number;
  started: number;
  readonly pausedBy: Set<string>;
}

@Injectable({ providedIn: 'root' })
export class DsyToastService {
  private nextId = 0;
  private readonly timers = new Map<number, ToastTimer>();
  private readonly state = signal<readonly DsyToastMessage[]>([]);
  readonly messages = this.state.asReadonly();
  private readonly preferences = signal<DsyToastAccessibility>({
    announcements: 'original',
    persistent: false,
  });
  readonly accessibility = this.preferences.asReadonly();

  constructor() {
    inject(DestroyRef).onDestroy(() => this.clear());
  }

  show(text: string, options: DsyToastOptions = {}): number {
    const message = { ...options, id: ++this.nextId, text };
    this.state.update((items) => [...items, message]);
    const duration = options.duration;
    if (!this.accessibility().persistent && duration && Number.isFinite(duration) && duration > 0) {
      this.timers.set(message.id, { remaining: duration, started: 0, pausedBy: new Set() });
      this.resume(message.id);
    }
    return message.id;
  }

  dismiss(id: number): void {
    clearTimeout(this.timers.get(id)?.timer);
    this.timers.delete(id);
    this.state.update((items) => items.filter((item) => item.id !== id));
  }

  clear(): void {
    this.stopTimers();
    this.state.set([]);
  }

  /** Making messages persistent cancels their scheduled expiry. */
  setAccessibility(preferences: Partial<DsyToastAccessibility>): void {
    this.preferences.update((current) => ({ ...current, ...preferences }));
    if (this.accessibility().persistent) this.stopTimers();
  }

  pause(id: number, reason = 'manual'): void {
    const record = this.timers.get(id);
    if (!record) return;
    record.pausedBy.add(reason);
    if (record.timer === undefined) return;
    clearTimeout(record.timer);
    record.timer = undefined;
    record.remaining = Math.max(0, record.remaining - (Date.now() - record.started));
  }

  resume(id: number, reason = 'manual'): void {
    const record = this.timers.get(id);
    if (!record) return;
    record.pausedBy.delete(reason);
    if (record.pausedBy.size || record.timer !== undefined) return;
    record.started = Date.now();
    record.timer = setTimeout(() => this.dismiss(id), record.remaining);
  }

  private stopTimers(): void {
    for (const record of this.timers.values()) clearTimeout(record.timer);
    this.timers.clear();
  }
}
