# FoodBern

Il menù della settimana (pranzo e cena) e la lista della spesa di casa. Solo frontend: Angular 21, nessun server, dati salvati nel telefono.

## Avvio in WebStorm

1. Estrai lo zip, poi **File > Open** e scegli la cartella `foodbern`.
2. Serve Node 20.19+, 22.12+ oppure 24+.
3. Nel terminale: `npm install`, poi `npm start`. L'app è su http://localhost:4200

Per provarla dal telefono sulla stessa rete Wi-Fi: `npm start -- --host 0.0.0.0`, poi apri `http://IP-DEL-PC:4200`.
Lo schermo sempre acceso funziona solo in https, quindi dalla versione su Vercel.

Test: `npm test -- --watch=false`. Build: `npm run build`.

## Online con Vercel (gratis)

1. Carica la cartella su un repository GitHub.
2. Su vercel.com: **Add New > Project**, importa il repository e premi **Deploy**. Le impostazioni sono già in `vercel.json`.
3. Apri l'indirizzo dal telefono e usa **Aggiungi alla schermata Home**.

Aggiungerla alla Home è importante su iPhone: Safari può cancellare i dati dei siti che non apri per una settimana, mentre quelli delle app sulla Home restano.

## Dove mettere le mani

| Cosa | File |
|---|---|
| Colori, carattere, molle delle animazioni | `src/styles.css`, blocco `:root` |
| Aspetto di una schermata | `src/app/features/<schermata>/*.html` e `*.css` |
| Disegni dei piatti | `src/app/shared/disegno.ts` |
| Apparecchi animati | `src/app/shared/metodo.html` e `metodo.css` |
| Mattonelle delle cucine e loro colori | `src/app/shared/mattonella.ts` |
| Carte da trascinare | `src/app/features/scegli/scegli.ts` |
| Ricette | `src/app/data/ricette-*.ts` |
| Ingredienti, reparti, allergeni, consigli | `src/app/data/ingredienti.ts` |
| Regole delle proposte | `src/app/core/proposte.ts` |
| Lista della spesa | `src/app/core/lista-spesa.ts` |

### Aggiungere una ricetta

Copia un blocco in `ricette-primi.ts`, `ricette-secondi.ts` o `ricette-contorni.ts` e cambia `id`. Le dosi sono per 4 persone.
Ogni voce di `cotture` è un modo alternativo di prepararla: l'app la propone se in casa ci sono tutti i `metodi` di almeno una.
L'illustrazione si compone da `arte`: `stoviglia`, `tipo`, due colori e la lista `sopra`. I valori possibili sono in `disegno.ts`.

## Stile

- Verde a pranzo, rosso a cena. In cucina: verde prepari, rosso cuoci, bianco completi.
- Due forme: la mattonella ad angoli vivi per i campi, il tondo del piatto per ciò che si tocca.
- Carattere unico: Archivo, stretto nei titoli per far stare grandi anche i nomi lunghi.
- I piatti che rotolano scorrendo usano le animazioni legate allo scorrimento: dove il browser non le supporta restano fermi.
- Con "Riduci movimento" attivo nel telefono le animazioni si spengono.

## Regole delle proposte

- Tre idee per pasto: primi a pranzo, secondi a cena. Se il secondo non è un piatto unico si sceglie anche il contorno.
- Un piatto non torna per 28 giorni, prima e dopo. Il vincolo si allenta solo se restano meno di tre ricette adatte.
- Piatti dal mondo: 4 a settimana, massimo 6 (modificabile).
- Dal lunedì al venerdì al massimo 45 minuti (modificabile).
- Le verdure di stagione escono più spesso.

## Da sapere

- I dati stanno in un solo telefono: cambiando telefono si riparte da zero.
- Allergeni: sono indicativi. Tracce e ingredienti cambiano da marca a marca, quindi conta sempre l'etichetta.
- Tempi e temperature sono indicativi e dipendono dagli apparecchi. Pollo, macinati e maiale vanno sempre cotti anche al centro.
