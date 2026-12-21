# Due percorsi verso lo stesso ottimo

**Laboratorio di Ricerca Operativa · 10 minuti · [Apri Symplex](https://symplex-ecru.vercel.app/)**

Un laboratorio universitario può dedicare cinque ore a due tipi di lavorazione. La prima produce due campioni all’ora e si può usare per quattro ore al massimo. La seconda produce tre campioni all’ora e si può usare per tre ore al massimo. Come conviene distribuire il tempo?

## 1. Fai una previsione

Le variabili `x1` e `x2` rappresentano ore di lavoro, anche frazionarie. Disegna la regione ammissibile e indica il vertice che ritieni ottimo. Partendo dall’origine, quale variabile aumenteresti per prima?

## 2. Confronta le regole

Apri il simplesso in modalità LP, con due variabili continue non negative e senza limiti superiori aggiuntivi. Seleziona **Testo**, incolla il modello e premi **Applica**.

```text
max z = 2x1 + 3x2
subject to
x1 <= 4
x2 <= 3
x1 + x2 <= 5
```

In **Regola di pivot** seleziona **Gradiente** (Dantzig). Avanza di un pivot alla volta e annota i vertici. Ripeti dall’origine con **Bland**. Se lavorate in coppia, provate una regola ciascuno e confrontate i risultati.

| Regola | Prima variabile entrante | Vertici dopo l’origine | N. di pivot | Campioni prodotti |
|---|---|---|---|---|
| Gradiente | … | … | … | … |
| Bland | … | … | … | … |

Quale vincolo impedisce di dedicare tutto il tempo alla lavorazione più produttiva? Perché le due regole possono scegliere vertici intermedi diversi?

## 3. Cambia una sola risorsa

Il laboratorio ha un’ora in più. Sostituisci soltanto l’ultimo vincolo con `x1 + x2 <= 6`. Quanti campioni aggiuntivi prevedi di ottenere? Verifica la previsione. A partire da quante ore un ulteriore aumento di tempo smette di essere utile?

<details>
<summary><strong>Soluzioni e verifica</strong></summary>

La seconda lavorazione produce più campioni all’ora, ma è limitata a tre ore. Conviene dedicarle tutte e tre le ore disponibili e usare le due rimanenti per la prima lavorazione.

| Regola | Prima entrante | Percorso | Pivot | Valori di z |
|---|---|---|---|---|
| Gradiente | x2 | (0, 0) → (0, 3) → (2, 3) | 2 | 0 → 9 → 13 |
| Bland | x1 | (0, 0) → (4, 0) → (4, 1) → (2, 3) | 3 | 0 → 8 → 11 → 13 |

Al primo passo il gradiente privilegia il guadagno unitario maggiore. Bland sceglie la variabile ammissibile con l’indice più basso. Entrambe arrivano a **13 campioni**. Il numero di pivot osservato riguarda questo esempio.

Per dimostrare l’ottimalità senza usare il simulatore, riscrivi la funzione obiettivo come `z = 2(x1 + x2) + x2`. I vincoli danno `z <= 2 × 5 + 3 = 13` e il punto (2, 3) raggiunge quel limite.

Con sei ore il nuovo ottimo è (3, 3), con **15 campioni**. Con sette ore si raggiunge (4, 3), con **17 campioni**. Da quel momento entrambe le lavorazioni hanno raggiunto il loro limite.

</details>

## Per chi ha provato l’esercizio

Se un passaggio risulta poco chiaro, [segnalalo nel progetto](https://github.com/for96/symplex/issues). Indica la regola scelta, il numero del pivot, il risultato che ti aspettavi e quello che hai osservato. Evita dati personali o materiale d’esame riservato.
