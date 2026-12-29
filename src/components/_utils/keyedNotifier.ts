import { batch, signal } from "nsh";
import type { Signal } from "nsh";

export interface KeyedNotifier<K> {
  /** Subscribe the current reactive tracking scope to notifications for `key`. */
  subscribe: (key: K) => number;
  /** Notify subscribers registered for `key` (no-op if nobody is subscribed). */
  notify: (key: K) => void;
  /** Notify subscribers for multiple keys inside a single `batch()`. */
  notifyMany: (keys: Iterable<K>) => void;
  /** Notify all subscribed keys matching `predicate` inside a single `batch()`. */
  notifyMatching: (predicate: (key: K) => boolean) => void;
  /** Notify every currently subscribed key inside a single `batch()`. */
  notifyAll: () => void;
  delete: (key: K) => boolean;
  clear: () => void;
  readonly size: number;
}

/**
 * Per-key fine-grained reactive notifier backed by lazily allocated signals.
 * Avoids broad version-bump fan-out in stores such as Form instances.
 */
export function createKeyedNotifier<K>(): KeyedNotifier<K> {
  const signals = new Map<K, Signal<number>>();

  const bump = (s: Signal<number>): void => {
    s.set(s() + 1);
  };

  return {
    subscribe: (key: K): number => {
      let s = signals.get(key);
      if (!s) {
        s = signal(0);
        signals.set(key, s);
      }
      return s();
    },
    notify: (key: K): void => {
      const s = signals.get(key);
      if (s) bump(s);
    },
    notifyMany: (keys: Iterable<K>): void => {
      const targets: Array<Signal<number>> = [];
      for (const k of keys) {
        const s = signals.get(k);
        if (s) targets.push(s);
      }
      if (targets.length === 0) return;
      batch(() => {
        for (let i = 0; i < targets.length; i += 1) {
          bump(targets[i]!);
        }
      });
    },
    notifyMatching: (predicate: (key: K) => boolean): void => {
      const targets: Array<Signal<number>> = [];
      for (const [k, s] of signals.entries()) {
        if (predicate(k)) targets.push(s);
      }
      if (targets.length === 0) return;
      batch(() => {
        for (let i = 0; i < targets.length; i += 1) {
          bump(targets[i]!);
        }
      });
    },
    notifyAll: (): void => {
      if (signals.size === 0) return;
      batch(() => {
        for (const s of signals.values()) {
          bump(s);
        }
      });
    },
    delete: (key: K): boolean => signals.delete(key),
    clear: (): void => signals.clear(),
    get size(): number {
      return signals.size;
    },
  };
}
