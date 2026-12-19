export const TRIAL_DURATION_MS = 300_000;
export const TRIAL_TIME_KEY = 'helpmath:trial-remaining-ms:v1';

/** One visitor budget per tab, shared by all lessons and languages. */
export class TrialClock {
  private balance = TRIAL_DURATION_MS;
  private activeSince: number | null = null;

  constructor(
    private readonly storage: Pick<Storage, 'getItem' | 'setItem'> | null,
    private readonly now: () => number = () => performance.now(),
  ) {
    try {
      const saved = storage?.getItem(TRIAL_TIME_KEY);
      if (!saved?.trim()) return;
      const value = Number(saved);
      if (Number.isFinite(value)) {
        this.balance = Math.max(0, Math.min(value, TRIAL_DURATION_MS));
      }
    } catch {
      // A browser that blocks session storage can still run the trial in memory.
    }
  }

  setActive(active: boolean): void {
    if (active === (this.activeSince !== null)) return;
    if (active) {
      this.activeSince = this.now();
    } else {
      this.save();
      this.activeSince = null;
    }
  }

  remainingMs(): number {
    if (this.activeSince !== null) {
      const now = Math.max(this.activeSince, this.now());
      this.balance = Math.max(0, this.balance - (now - this.activeSince));
      this.activeSince = now;
    }
    return this.balance;
  }

  save(): void {
    const remaining = this.remainingMs();
    try {
      this.storage?.setItem(TRIAL_TIME_KEY, String(remaining));
    } catch {
      // The in-memory balance remains authoritative for this clock.
    }
  }
}
