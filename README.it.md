# Symplex

[Apri il simulatore](https://symplex-ecru.vercel.app/) · [English](README.md) · [Libreria JavaScript](packages/core/README.md) · [Laboratorio con soluzioni](docs/laboratorio.md)

Segui il simplesso un pivot alla volta. Modello, regione ammissibile e tableau sono affiancati per mostrare quale vincolo ferma lo spostamento e come cambia la base. I calcoli avvengono nel browser, senza registrazione.

![Il simulatore in italiano con il percorso fino al vertice (2, 3) e il tableau del secondo pivot](docs/images/symplex-it.png)

## Prova in due minuti

Apri **Simplesso**, scegli **Testo**, incolla il modello e premi **Applica**. Usa due variabili continue non negative senza limiti superiori aggiuntivi.

```text
max z = 2x1 + 3x2
subject to
x1 <= 4
x2 <= 3
x1 + x2 <= 5
```

Avanza con **→**. Riparti dal tableau iniziale e confronta **Gradiente** (Dantzig) e **Bland**.

| Regola | Vertici dopo l’origine | Pivot | Massimo |
| --- | --- | ---: | ---: |
| Gradiente | (0, 3) → (2, 3) | 2 | 13 |
| Bland | (4, 0) → (4, 1) → (2, 3) | 3 | 13 |

Perché 13 è il massimo? Riscrivi l’obiettivo come `2(x1 + x2) + x2`. Gli ultimi due vincoli impongono il limite `2 × 5 + 3`, raggiunto in (2, 3). Sostituisci 5 con 6 e confronta il risultato con la tabella di sensitività.

## Tre ambienti di lavoro

- **Simplesso** — inserisci il modello come testo o coefficienti, segui le due fasi e studia gli intervalli di sensitività dei costi e dei termini noti. Con due variabili puoi seguire i vertici sul grafico. Per i modelli interi compatibili puoi applicare tagli di Gomory o di copertura e seguire il simplesso duale.
- **Dualità** — inserisci una soluzione candidata del primale o del duale. Controlla gli scarti complementari, l’ammissibilità e i valori delle funzioni obiettivo.
- **CNF** — prova `A1 => (A2 xor A3)` in modalità **Formula**. Segui le riscritture logiche e la conversione delle clausole in vincoli lineari binari. La modalità per le frasi supporta una sintassi controllata.

Il simulatore è pensato per esercizi di piccole dimensioni. Le tolleranze numeriche possono incidere sui problemi mal condizionati. Il rilassamento lineare può dare un ottimo frazionario. I tagli sono operazioni didattiche e non garantiscono da soli una soluzione intera ottima.

## Avvio locale

Dalla radice del progetto, con Node.js 18 o successivo e npm 8 o successivo, esegui i comandi seguenti.

```sh
npm ci
npm test
npm run build
```

Apri `index.html`. Il primo avvio richiede una connessione per React e i font. Con `npm run dev` il bundle si aggiorna quando salvi i file. Ricarica la pagina per vedere le modifiche.

Per provare il service worker usa HTTPS oppure un server su localhost, ad esempio `python -m http.server 8000 --bind 127.0.0.1`. Su Windows puoi anche usare `Avvia.cmd` se Python è disponibile come `python`. Cronologia e preferenze restano nel browser. Cancellando i dati del sito si perdono i salvataggi.

## Motore separato

```sh
node packages/core/examples/pivots.mjs
npm run pack:core
```

L’app usa lo stesso pacchetto npm descritto nella [guida alle API](packages/core/README.md). Puoi installare l’archivio locale in un altro progetto senza React. La [guida per chi contribuisce](CONTRIBUTING.md) spiega dove intervenire, come eseguire i test e come segnalare un errore.

## Origine

Symplex è nato per studiare Ricerca Operativa. È un progetto studentesco indipendente sviluppato con il supporto di strumenti di intelligenza artificiale.

## Distribuzione

Al momento la repo è priva di una licenza open source. Il motore è disponibile come pacchetto locale e non è stato pubblicato su npm.
