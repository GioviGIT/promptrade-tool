Promptrade Tool - motore senza IA

Tool: https://promptrade-tool.web.app/
Ricerca: https://github.com/GioviGIT/promptrade-tool/actions/workflows/research.yml

GitHub Actions esegue il ricercatore pubblico ogni giorno alle 05:21 UTC (la coda GitHub puo ritardare l'avvio) e su richiesta con Run workflow. Usa un runner standard in questo repository pubblico, con limite di 25 minuti e senza artefatti archiviati a pagamento.
Il risultato e public-data/research.json. Il tool ospitato su Firebase Spark lo legge all'apertura, su richiesta e ogni cinque minuti mentre la pagina e attiva. Le pagine Firebase non vengono ripubblicate a ogni ricerca: viene aggiornato il dataset pubblico GitHub.

Accounting, inventari dei Player e criteri personali restano nel browser. Non aggiungere CSV, backup del browser, file .desk-*, credenziali o token al repository. Nessuna IA, nessuna chiave Google su GitHub e nessun servizio a pagamento attivato da questo flusso.
Un job terminato con successo non garantisce tutte le fonti leggibili: gli errori e i dati mancanti restano indicati nei risultati. Nuovi dati richiedono un ricalcolo della proposta.
