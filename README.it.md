# Valdoro: pubblicare un gioco per telefono con un agente AI

*[Read in English](README.md)*

Valdoro è uno strategico medievale in tempo reale per telefono, disponibile su App Store e Google Play. Non ne ho scritto il codice a mano: io ho fissato gli obiettivi, deciso e approvato; un agente AI ([Claude Code](https://claude.com/claude-code)) ha scritto il codice, lo ha provato, ha creato le build e le ha inviate agli store.

Questo archivio racconta **come funziona**, con un pezzo vero del gioco che puoi eseguire. Il gioco completo non è pubblico.

![Un villaggio di Valdoro](media/village.jpg)

**Per giocare:** [App Store](https://apps.apple.com/it/app/valdoro/id6847330506) · [Google Play](https://play.google.com/store/apps/details?id=app.valdoro.game)

## Come funziona

![Come funziona: i miei obiettivi vanno all'agente principale, che pianifica e scrive codice e test; per la revisione del 30 dicembre si sono aggiunti due revisori e un verificatore; poi test, partite simulate e telefono vero; io approvo; l'agente crea le build e le invia; i feedback dei giocatori fanno ripartire il giro](media/process-it.svg)

**Io decido all'inizio e alla fine, l'agente fa il lavoro in mezzo.** Fisso l'obiettivo e niente esce senza il mio sì. Di solito fa tutto un solo agente; per la [revisione del 30 dicembre](docs/multi-agent.md) ho aggiunto due revisori e un verificatore con il compito di smentirli.

## Più agenti servivano davvero? L'ho misurato

Dieci difetti piantati nel codice, tre prove per configurazione, regole scritte prima di iniziare:

| | Difetti piantati trovati | Token medi |
|---|---|---|
| Un agente | 9 su 10, in ogni prova | 226.000 |
| Due revisori | 9 su 10, in ogni prova | 397.000 |
| Due revisori + verificatore | 9 su 10, in ogni prova | 598.000 |

**In questo test non ho misurato alcun vantaggio nell'aggiungere agenti**, solo un costo maggiore. Il test era però troppo facile per distinguere le configurazioni, e i difetti li ha piantati lo stesso modello che li cercava. Metodo, dati grezzi, critiche ricevute e limiti: [docs/experiment.md](docs/experiment.md) (in inglese).

## Una versione, dall'inizio alla fine

Il 28 dicembre 2026 i giocatori mi hanno detto due cose: i soldati non difendevano gli edifici sotto attacco e le mappe erano sempre uguali.

| Ora | Cosa è successo | Chi |
|---|---|---|
| 12:40 | Feedback passati all'agente | io |
| 13:03 | Piano approvato: difesa automatica, mappe nuove, tre misure | io |
| 13:19 | Codice scritto, test superati, partite intere simulate fra computer | agente |
| 14:32 | «Hai il cellulare Android connesso, prova» | io |
| 14:52 | Prova sul telefono: altri due difetti trovati e corretti | agente |
| 15:06 | Via libera alla pubblicazione | io |
| 15:19 | Versione Android inviata a Google | agente |
| 15:38 | Accesso all'account Apple | io |
| 15:40 | Versione iPhone inviata ad Apple | agente |

Tre ore dai feedback all'invio su entrambi gli store. Due giorni dopo la 1.1.0 era pubblica su tutti e due.

La parte più utile è ciò che è andato storto nel mezzo: [docs/case-defenders.md](docs/case-defenders.md) (in inglese).

## Provalo

È il generatore che crea le mappe da schermaglia del gioco. Serve solo Node.js 22.18 o successivo, senza installare altro.

```sh
npm test                              # 720 mappe controllate: eque, collegate, tutte diverse
node tools/draw-map.ts river medium 7 # disegna una mappa nella cartella out/
```

## Approfondimenti (in inglese)

[Architettura](docs/architecture.md) · [Processo](docs/process.md) · [Revisione con più agenti](docs/multi-agent.md) · [Esperimento](docs/experiment.md) · [Build e pubblicazione](docs/release.md) · [Video promozionali](docs/video.md) · [Un caso reale](docs/case-defenders.md)

## Limiti

- È un lavoro applicato *con* un modello di AI: non comprende l'addestramento o la modifica di modelli e non è ricerca.
- La revisione del gioco pubblicato è una sola prova. L'esperimento successivo aggiunge il confronto con un agente singolo, ma è esplorativo: tre prove, un solo codice, un solo modello.
- Gli 11 difetti della revisione (7 confermati, 4 in parte) e i sette veri trovati durante l'esperimento sono corretti nella versione 1.1.1, pubblica su Google Play dal 30 dicembre 2026. La versione per iPhone non è ancora pubblica.
- I controlli dicono se il gioco *funziona*, non se è *divertente*: serve ancora qualcuno che ci giochi.
- Le prestazioni sono state misurate su un solo telefono Android.
- La prima versione iPhone è stata rimandata indietro da Apple, che chiedeva più informazioni e un video da un dispositivo vero. L'ho registrato io.
- L'online esiste ma è spento: non c'è ancora un server pubblico.

© 2026 Simone De Rinaldo. Il codice è pubblicato per essere letto ed eseguito come parte di questo caso di studio. Non è concesso riutilizzarlo in altri prodotti.
