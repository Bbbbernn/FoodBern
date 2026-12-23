import { Injectable, computed, signal } from '@angular/core';

export interface TimerCucina {
  id: number;
  nome: string;
  fine: number;
  suonato: boolean;
}

/** Timer che restano attivi anche cambiando pagina. */
@Injectable({ providedIn: 'root' })
export class TimerService {
  readonly attivi = signal<TimerCucina[]>([]);
  private readonly adesso = signal(Date.now());
  private audio?: AudioContext;
  private battito?: ReturnType<typeof setInterval>;
  private prossimo = 1;

  readonly elenco = computed(() =>
    this.attivi().map((t) => ({ ...t, restano: Math.max(0, Math.ceil((t.fine - this.adesso()) / 1000)) })),
  );

  avvia(nome: string, minuti: number): void {
    // L'audio si può attivare solo durante un tocco: per questo parte qui.
    try {
      this.audio ??= new AudioContext();
      void this.audio.resume();
    } catch {
      /* senza audio resta l'avviso a schermo */
    }
    this.adesso.set(Date.now());
    this.attivi.update((l) => [...l, { id: this.prossimo++, nome, fine: Date.now() + minuti * 60_000, suonato: false }]);
    this.battito ??= setInterval(() => this.controlla(), 500);
  }

  togli(id: number): void {
    this.attivi.update((l) => l.filter((t) => t.id !== id));
    if (!this.attivi().length) {
      clearInterval(this.battito);
      this.battito = undefined;
    }
  }

  static formato(sec: number): string {
    return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
  }

  private controlla(): void {
    const ora = Date.now();
    this.adesso.set(ora);
    if (this.attivi().some((t) => !t.suonato && t.fine <= ora)) {
      this.attivi.update((l) => l.map((t) => (t.fine <= ora ? { ...t, suonato: true } : t)));
      this.suona();
    }
  }

  private suona(): void {
    navigator.vibrate?.([300, 150, 300, 150, 300]);
    if (!this.audio) return;
    for (let i = 0; i < 6; i++) {
      const o = this.audio.createOscillator();
      const g = this.audio.createGain();
      const t = this.audio.currentTime + i * 0.45;
      o.frequency.value = i % 2 ? 660 : 880;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.4, t + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
      o.connect(g).connect(this.audio.destination);
      o.start(t);
      o.stop(t + 0.4);
    }
  }
}
