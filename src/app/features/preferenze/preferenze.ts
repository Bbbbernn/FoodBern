import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { ArchivioService } from '../../core/archivio.service';
import { SceltaService } from '../../core/scelta.service';
import { CampoCucineComponent } from '../../shared/campi/campo-cucine';
import { CampoDispensaComponent } from '../../shared/campi/campo-dispensa';
import { CampoEsclusioniComponent } from '../../shared/campi/campo-esclusioni';
import { CampoMetodiComponent } from '../../shared/campi/campo-metodi';
import { ContatoreComponent } from '../../shared/campi/contatore';

@Component({
  selector: 'app-preferenze',
  imports: [CampoCucineComponent, CampoDispensaComponent, CampoEsclusioniComponent, CampoMetodiComponent, ContatoreComponent],
  templateUrl: './preferenze.html',
  styleUrl: './preferenze.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PreferenzeComponent {
  protected readonly archivio = inject(ArchivioService);
  private readonly router = inject(Router);

  constructor() {
    // Le proposte già mostrate potrebbero non valere più con i nuovi gusti.
    inject(SceltaService).dimentica();
  }

  protected ricomincia(): void {
    this.archivio.ricomincia();
    void this.router.navigateByUrl('/benvenuto');
  }
}
