# Easy Finance

**[Apri Easy Finance · Launch the app](https://d-berton.github.io/easy-finance/)** · [Italiano](#italiano) · [English](#english)

## Italiano

Easy Finance ti aiuta a seguire entrate, spese e risparmi dal telefono o dal computer. Puoi usarla senza registrazione e, dopo il primo caricamento, anche offline.

### Provala in un minuto

1. [Apri l’app](https://d-berton.github.io/easy-finance/) e scegli **Prova con dati di esempio**. Se hai già un archivio, trovi la demo in **Impostazioni**.
2. In **Movimenti** tocca **Filtri** per scegliere categoria o pagamento. In **Analisi** seleziona dicembre 2026 per vedere i grafici con i dati di esempio.
3. Tocca **Esci dalla demo** per tornare al tuo archivio. I movimenti di prova sono temporanei. Puoi anche importare [demo.json](./demo.json) per aprire la stessa demo.

### Funzioni

- Registra una spesa con **+**: importo, nome, categoria (anche tra quelle usate di recente) e **Salva**. **Entrata** è a un tocco, gli altri tipi sono sotto **Altro…**. Puoi annullare subito dopo il salvataggio. Categorie, fonti di entrata e metodi di pagamento si creano nello stesso modulo.
- Scorri i movimenti divisi per giorno, con il totale di ogni giorno. Tocca una categoria in un grafico per vedere i suoi movimenti.
- Controlla il budget settimanale. Il ciclo mensile parte il 10, anticipato al venerdì se cade di sabato e posticipato al lunedì se cade di domenica.
- Confronta mesi e anni, segui le spese cumulative e personalizza i grafici spostando, ridimensionando o nascondendo le schede.
- Gestisci abbonamenti e investimenti da **Altro**. In **Impostazioni** scegli italiano o inglese, design (Liquid Glass o Minimale), tema di sistema, chiaro o scuro e colore; su computer anche dalla barra superiore. Gli importi sono in euro.

### Installazione su iPhone

Apri [Easy Finance](https://d-berton.github.io/easy-finance/) in Safari. Tocca **Condividi → Aggiungi alla schermata Home**. Se disponibile, attiva **Apri come app web** e conferma. Avvia l’app dall’icona mentre sei online. In **Impostazioni**, verifica che compaia **Accesso offline pronto** prima di provarla in modalità aereo.

### Installazione su Android

Apri [Easy Finance](https://d-berton.github.io/easy-finance/) in Chrome. Dal menu **⋮** scegli **Aggiungi a schermata Home** (o **Installa app**) e conferma l’installazione, non la semplice scorciatoia. Avvia l’app dall’icona mentre sei online. In **Impostazioni**, verifica che compaia **Accesso offline pronto** prima di provarla in modalità aereo. Dopo il primo salvataggio dovrebbe comparire anche **Archiviazione persistente attiva**. Il gesto **Indietro** torna alla schermata precedente e da **Oggi** chiude l’app. L’app installata condivide i dati del sito con Chrome: esporta un backup prima di cancellarli.

### Dati e backup

I movimenti rimangono nel browser sul dispositivo. Non c’è sincronizzazione automatica fra telefono e computer. Prima di cambiare dispositivo, cancellare i dati del sito o rimuovere l’app, usa **Impostazioni → Esporta backup JSON**. Sul nuovo dispositivo apri l’app dall’icona e scegli **Importa archivio Easy Finance**. Il ripristino di un backup personale sostituisce i dati locali dopo conferma.

**I backup sono in chiaro.** Conservali in un luogo privato. Non caricarli nel repository e non allegarli alle segnalazioni.

### Avvio locale

Scarica ed estrai il repository. Servono un browser aggiornato e Python 3.7 o successivo. Apri il terminale nella cartella che contiene `index.html` ed esegui:

```sh
python3 -m http.server 4173 --bind 127.0.0.1
```

Apri <http://127.0.0.1:4173/>. Per fermare il server premi `Ctrl+C`. L’archivio locale è separato da quello del sito pubblico.

## English

Easy Finance helps you track income, expenses and savings on your phone or computer. No account is required. Once the app has loaded, you can also use it offline.

### Try it in a minute

1. [Open the app](https://d-berton.github.io/easy-finance/), select **EN** and choose **Try sample data**. If you already have an archive, open the demo from **Settings**.
2. In **Transactions**, tap **Filters** to pick a category or payment method. In **Analytics**, select December 2026 to explore the sample charts.
3. Select **Leave demo** to return to your archive. Demo transactions are temporary. Importing [demo.json](./demo.json) opens the same demo.

### Features

- Record an expense with **+**: amount, name, category (including recently used ones) and **Save**. **Income** is one tap away and the other types are under **Other…**. You can undo right after saving. Create categories, income sources and payment methods in the same form.
- Browse transactions grouped by day, with daily totals. Tap a category in a chart to see its transactions.
- Track your weekly budget. Each monthly cycle starts on the 10th, moving to Friday if it falls on Saturday or Monday if it falls on Sunday.
- Compare months and years, track cumulative spending, and rearrange, resize or hide charts.
- Manage subscriptions and investments under **More**. In **Settings**, choose Italian or English, a design (Liquid Glass or Minimal), a system, light or dark theme and an accent color; on a computer these are also in the top bar. Amounts are in euros.

### Install on iPhone

Open [Easy Finance](https://d-berton.github.io/easy-finance/) in Safari. Tap **Share → Add to Home Screen**. Enable **Open as Web App** if available and confirm. Launch the app from its icon while online. Look for **Ready for offline use** in **Settings** before testing in airplane mode.

### Install on Android

Open [Easy Finance](https://d-berton.github.io/easy-finance/) in Chrome. From the **⋮** menu, choose **Add to Home screen** (or **Install app**) and confirm the installation rather than a plain shortcut. Launch the app from its icon while online. Look for **Ready for offline use** in **Settings** before testing in airplane mode. After your first save, **Persistent storage enabled** should also appear. The **Back** gesture returns to the previous screen and closes the app from **Today**. The installed app shares site data with Chrome, so export a backup before clearing it.

### Data and backups

Transactions stay in your browser on your device. There is no automatic sync between devices. Before switching devices, clearing site data or removing the app, use **Settings → Export JSON backup**. On the new device, open the app from its icon and select **Import Easy Finance archive**. Restoring a personal backup replaces local data after confirmation.

**Backups are unencrypted.** Keep them private. Never upload them to the repository or attach them to issues.

### Run locally

Download and extract the repository. You need a modern browser and Python 3.7 or later. In the directory containing `index.html`, run:

```sh
python3 -m http.server 4173 --bind 127.0.0.1
```

Open <http://127.0.0.1:4173/>. Press `Ctrl+C` to stop the server. Local and hosted copies use separate archives.

---

[Segnala un problema · Report an issue](https://github.com/d-berton/easy-finance/issues) · [Plus Jakarta Sans — SIL Open Font License](./font-license.txt)
