const express = require('express');
const fs = require('fs');
const app = express();
const port = 3000;

// File dove salviamo i dati
const filePath = 'visite.json';

// Funzione per caricare i dati da file
function caricaDati() {
  if (fs.existsSync(filePath)) {
    return JSON.parse(fs.readFileSync(filePath));
  } else {
    return { totaleVisite: 0, visitePerUtente: {} };
  }
}

// Funzione per salvare i dati su file
function salvaDati(dati) {
  fs.writeFileSync(filePath, JSON.stringify(dati, null, 2));
}

// Carichiamo i dati all'avvio
let dati = caricaDati();

// Homepage -> conta visita
app.get('/', (req, res) => {
  dati.totaleVisite++;

  // Otteniamo l'IP dell'utente
  const ip = req.ip;

  if (dati.visitePerUtente[ip]) {
    dati.visitePerUtente[ip]++;
  } else {
    dati.visitePerUtente[ip] = 1;
  }

  // Salviamo ogni modifica
  salvaDati(dati);

  res.send(`
    <h1>Benvenuto nel server con contatore!</h1>
    <p>Hai visitato questa pagina ${dati.visitePerUtente[ip]} volte.</p>
    <p>Visite totali al sito: ${dati.totaleVisite}</p>
    <p>Vai su <a href="/classifica">/classifica</a> per vedere la classifica utenti.</p>
  `);
});

// Endpoint classifica utenti
app.get('/classifica', (req, res) => {
  // Ordiniamo gli utenti per numero di visite (dal più alto al più basso)
  const classifica = Object.entries(dati.visitePerUtente)
    .sort((a, b) => b[1] - a[1])
    .map(([ip, visite]) => ({ ip, visite }));

  res.json({
    totale_visite: dati.totaleVisite,
    classifica_utenti: classifica
  });
});

// Avvio del server
app.listen(port, () => {
  console.log(`Server attivo su http://localhost:${port}`);
});
