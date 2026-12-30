# 🌉 DomHouse Emulated Hue Card

[![hacs_badge](https://img.shields.io/badge/HACS-Custom-orange.svg)](https://github.com/hacs/integration)
[![version](https://img.shields.io/badge/version-v1.0.1-blue.svg)](https://github.com/SalvatoreITA/domhouse-emulated-hue-card/releases)
[![license](https://img.shields.io/badge/license-MIT-yellow.svg)](LICENSE)
[![maintainer](https://img.shields.io/badge/maintainer-Salvatore_Lentini_--_DomHouse.it-green.svg)](https://www.domhouse.it)

## 📖 Descrizione

Card Lovelace per tenere d'occhio il bridge **[Emulated Hue Custom](https://github.com/SalvatoreITA/Emulated-Hue)** in Home Assistant: vedi subito se l'**Echo master** sta contattando il bridge e se ci sono **IP non autorizzati** che lo interrogano, senza aprire i log.

![Anteprima della card](images/preview.png)

## ✨ Caratteristiche

- **Stato del master a colpo d'occhio**: icona, testo e colore cambiano da soli.
- **Barra della soglia**: si svuota man mano che passa il tempo dall'ultimo contatto e diventa rossa quando la soglia è superata.
- **Contatore degli IP non autorizzati**, con l'elenco degli indirizzi e l'ora dell'ultima richiesta (dal più recente).
- **Si aggiorna da sola** ogni 30 secondi, anche se il master smette di farsi sentire.
- **Editor grafico**: si configura tutto dall'interfaccia, senza scrivere YAML.
- **Tema chiaro e scuro**: usa i colori del tuo tema.
- **Nessuna dipendenza**: non servono altre card.

## 📋 Requisiti

Serve l'integrazione **[Emulated Hue Custom](https://github.com/SalvatoreITA/Emulated-Hue)**, che crea i due sensori usati dalla card:

| Sensore | Cosa contiene |
| ----- | ----- |
| `sensor.emulated_hue_ultimo_contatto_master` | Data e ora dell'ultima richiesta arrivata dall'Echo master. |
| `sensor.emulated_hue_ip_non_autorizzati` | Quanti IP fuori da `upnp_allowed_ips` hanno interrogato il bridge, con l'elenco nell'attributo `ip`. |

> ℹ️ L'Emulated Hue ufficiale di Home Assistant non crea questi sensori: con quella integrazione la card non funziona.

## 📦 Installazione

### Opzione A — HACS (consigliata)

1. In HACS apri il menu **⋮ → Repository personalizzati**.
2. Incolla `https://github.com/SalvatoreITA/domhouse-emulated-hue-card`, tipo **Dashboard**, poi **Aggiungi**.
3. Cerca **DomHouse Emulated Hue Card** e scaricala.
4. Ricarica la pagina del browser (**Ctrl + F5**).

### Opzione B — Manuale

1. Copia `domhouse-emulated-hue-card.js` nella cartella `config/www/`.
2. Vai in **Impostazioni → Plance → ⋮ → Risorse** e aggiungi:
   - URL: `/local/domhouse-emulated-hue-card.js?v=1.0.1`
   - Tipo: **Modulo JavaScript**
3. Ricarica la pagina del browser (**Ctrl + F5**).

> ℹ️ Se non vedi la voce **Risorse**, attiva la **Modalità avanzata** nel tuo profilo utente.

## ⚙️ Configurazione

Modifica la plancia → **Aggiungi scheda** → cerca **DomHouse Emulated Hue Card**. Se i sensori hanno il nome predefinito, vengono riconosciuti da soli.

In YAML:

```yaml
type: custom:domhouse-emulated-hue-card
name: Emulated Hue
entity: sensor.emulated_hue_ultimo_contatto_master
unauthorized_entity: sensor.emulated_hue_ip_non_autorizzati
threshold: 10
```

| Opzione | Obbligatoria | Default | Descrizione |
| ----- | ----- | ----- | ----- |
| `entity` | Sì | – | Sensore dell'ultimo contatto del master. |
| `unauthorized_entity` | No | – | Sensore degli IP non autorizzati. Se manca, contatore ed elenco non compaiono. |
| `name` | No | `Emulated Hue` | Titolo della card. |
| `threshold` | No | `10` | Minuti senza contatti oltre i quali il master è considerato silenzioso. |

Toccando l'icona o il titolo si apre il dettaglio del sensore del master; toccando il contatore, quello degli IP.

## 🚦 Cosa significano gli stati

| Stato | Colore | Significato |
| ----- | ----- | ----- |
| **Master attivo** | 🟢 Verde | L'Echo master ha contattato il bridge entro la soglia. |
| **Master silenzioso** | 🔴 Rosso | Nessun contatto oltre la soglia: controlla che l'Echo sia acceso e in rete. |
| **Nessun contatto dall'avvio** | 🟠 Arancione | Home Assistant è appena ripartito e il master non si è ancora fatto sentire. |
| **Sensore non trovato** | ⚪ Grigio | Il sensore indicato non esiste: controlla il nome o l'integrazione. |

> ℹ️ Se l'Echo è acceso e in rete ma ha perso il collegamento col cloud Amazon, la card resta verde: in quel caso continua a leggere il bridge in locale, ma non esegue i comandi vocali.

## 🔧 Problemi comuni

- **"Custom element doesn't exist"**: la risorsa non è caricata. Ricarica con **Ctrl + F5** e controlla che sia presente in **Risorse**.
- **Vedo ancora la versione vecchia dopo un aggiornamento**: svuota la cache del browser o dell'app. Con l'installazione manuale cambia anche il numero dopo `?v=`.
- **Compare un IP non autorizzato che conosco**: se apri `/api/nouser/lights` dal browser, viene contato anche il tuo PC. L'elenco si azzera al riavvio di Home Assistant.

## ☕ Supporta il Progetto

Ogni piccolo supporto fa un'enorme differenza: mi aiuta a mantenere vivo l'entusiasmo e mi stimola a creare e condividere nuove soluzioni per la community. Grazie di cuore per il tuo aiuto! 🚀

[![ko-fi](https://ko-fi.com/img/githubbutton_sm.svg)](https://ko-fi.com/salvatore_dh)

## 📄 Licenza

Distribuita con licenza [MIT](LICENSE).

## ❤️ Crediti
Sviluppato da [Salvatore Lentini - DomHouse.it](https://www.domhouse.it)
