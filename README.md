# Kleiderbörse & Laden Bellach – Website

Moderne, statische One-Page-Website als Ersatz für die bisherige Jimdo-Seite (www.boerse-bellach.ch).

## Aufbau

```
index.html              Die komplette Seite (alle Inhalte)
assets/css/style.css    Gestaltung (Farben als Variablen in :root, Dunkelmodus inklusive)
assets/js/main.js       Offen/Geschlossen-Anzeige, mobiles Menü, Bildergalerie
assets/img/             Fotos (WebP, je 800 px und 1600 px breit) und Logo
assets/fonts/           Schriften Fraunces & Nunito (lokal, SIL Open Font License)
assets/docs/            AGB als PDF
```

Keine Build-Tools, keine Cookies, keine externen Dienste: Der Ordner kann so, wie er ist,
auf jedem Webhosting (z. B. GitHub Pages, Netlify, Hosttech, Infomaniak) veröffentlicht werden.

## Lokal ansehen

```bash
python3 -m http.server 8000
```

Danach http://localhost:8000 im Browser öffnen.

## Häufige Anpassungen

| Was | Wo |
| --- | --- |
| «Aktuell gesucht» und Stand-Datum | `index.html`, Abschnitt `id="ware-bringen"` (Block `.wanted`) |
| Neu eingetroffene Artikel | `index.html`, Abschnitt `id="neu"` |
| Öffnungszeiten | `index.html` (Tabelle `.hours` und JSON-LD im `<head>`) **und** `assets/js/main.js` (`HOURS`) |
| AGB | PDF in `assets/docs/` ersetzen |
| Impressum | `index.html`, Abschnitt `id="impressum"` – Inhaber/in noch ergänzen |

Neue Fotos: als WebP in zwei Grössen ablegen (`name-800.webp`, `name-1600.webp`).

## Veröffentlichung (GitHub Pages)

Die Seite wird über GitHub Pages direkt aus dem Branch veröffentlicht
(Settings → Pages → «Deploy from a branch»). Jeder Push ist nach ca. 1 Minute online:
https://devcode-lab.github.io/Homepage-Kleiderb-rse/

Eigene Domain (z. B. www.boerse-bellach.ch): unter Settings → Pages → Custom domain eintragen
und beim Domain-Anbieter einen CNAME-Eintrag `www` → `devcode-lab.github.io` setzen.
