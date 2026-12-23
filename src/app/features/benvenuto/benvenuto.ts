import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { ArchivioService } from '../../core/archivio.service';
import { ricetta } from '../../core/catalogo';
import { CampoCucineComponent } from '../../shared/campi/campo-cucine';
import { CampoDispensaComponent } from '../../shared/campi/campo-dispensa';
import { CampoEsclusioniComponent } from '../../shared/campi/campo-esclusioni';
import { CampoMetodiComponent } from '../../shared/campi/campo-metodi';
import { ContatoreComponent } from '../../shared/campi/contatore';
import { PiattoComponent } from '../../shared/piatto';

const PASSI = [
  { titolo: 'Quanti siete a tavola?', testo: 'Le dosi partono da qui. Potrai cambiarle per ogni singolo pasto.' },
  { titolo: 'Cosa non mangiate?', testo: 'Le ricette con questi ingredienti non verranno mai proposte.' },
  { titolo: 'Con cosa cucinate?', testo: 'Tocca tutto quello che avete: ogni ricetta si adatta.' },
  { titolo: 'Che cucine vi incuriosiscono?', testo: "L'italiana c'è sempre. Scegli da dove arrivano gli altri piatti." },
  { titolo: 'Cosa avete sempre in casa?', testo: 'Questi prodotti non finiranno nella lista della spesa.' },
];

@Component({
  selector: 'app-benvenuto',
  imports: [
    CampoCucineComponent,
    CampoDispensaComponent,
    CampoEsclusioniComponent,
    CampoMetodiComponent,
    ContatoreComponent,
    PiattoComponent,
  ],
  templateUrl: './benvenuto.html',
  styleUrl: './benvenuto.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BenvenutoComponent {
  protected readonly archivio = inject(ArchivioService);
  private readonly router = inject(Router);
  protected readonly passi = PASSI;
  /** -1 = copertina. */
  protected readonly passo = signal(-1);
  /** Tre colonne di piatti: verde, bianca, rossa. */
  protected readonly muro = [
    ['pomodoro-basilico', 'bibimbap', 'risotto-milanese', 'ramen'],
    ['insalata-greca', 'lasagne', 'curry-verde', 'cheeseburger'],
    ['cacio-pepe', 'shakshuka', 'carbonara', 'tacos'],
  ].map((colonna) => colonna.map((id) => ricetta(id)).filter((r) => !!r));
  protected readonly bloccato = computed(() => this.passo() === 2 && !this.archivio.pref().metodi.length);

  protected vai(n: number): void {
    if (n >= PASSI.length) {
      this.archivio.aggiornaPref({ configurato: true });
      // Chiede al browser di non cancellare i dati quando manca spazio.
      void navigator.storage?.persist?.();
      void this.router.navigateByUrl('/');
      return;
    }
    this.passo.set(n);
    window.scrollTo(0, 0);
  }
}
