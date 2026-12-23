import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter, map } from 'rxjs';
import { ArchivioService } from './core/archivio.service';
import { TimerService } from './core/timer.service';
import { IconaComponent } from './shared/icona';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, IconaComponent],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  protected readonly timer = inject(TimerService);
  protected readonly archivio = inject(ArchivioService);
  protected readonly formato = TimerService.formato;
  private readonly url = toSignal(
    inject(Router).events.pipe(
      filter((e) => e instanceof NavigationEnd),
      map((e) => e.urlAfterRedirects),
    ),
    { initialValue: '/benvenuto' },
  );
  /** Barra nascosta nelle pagine a tutto schermo. */
  protected readonly barra = computed(() => !/^\/(benvenuto|cucina|scegli|ricette\/)/.test(this.url()));
  /** Posizione della sezione aperta: ci scivola sotto il segno della barra. */
  protected readonly sezione = computed(() => Math.max(0, ['/ricette', '/spesa', '/preferenze'].findIndex((s) => this.url().startsWith(s)) + 1));
}
