# Geburtstagsgutschein

Statische Seite ohne Build-Schritt und ohne externe Ressourcen.
Adresse nach dem Deployment: <https://chrisilutz.github.io/gutschein/>

## Anpassen

- **Texte:** `public/index.html`
- **Farben:** Variablen am Anfang von `public/style.css`
- **Druckdauer, Schichtzahl und Konfetti:** Konstanten am Anfang von `public/script.js`
- **Druckermodell im Hintergrund:** `public/printer.svg`, Deckkraft über `opacity` in der ersten Zeile

Lokal ansehen: `python3 -m http.server -d public`, dann <http://localhost:8000> öffnen.

## Deployment (GitHub Pages)

1. Im Gratis-Tarif muss das Repository öffentlich sein:
   **Settings → General → Danger Zone → Change visibility**.
   Mit GitHub Pro kann es privat bleiben.
2. **Settings → Pages → Build and deployment → Source: GitHub Actions** wählen.
3. **Actions → GitHub Pages → Run workflow** starten.

Danach veröffentlicht jeder Push auf `main` den Ordner `public/` automatisch.

## QR-Code

`qr/gutschein-qr.svg` ist die Druckvorlage, `qr/gutschein-qr.png` die Alternative.
Neu erzeugen, falls sich die Adresse ändert:

```sh
pip install segno
python qr/generate.py https://neue-adresse.example/
```

- Mindestens 3 × 3 cm drucken, den weißen Rand nicht beschneiden.
- Vor dem Druck mit dem Handy testen, sobald die Seite online ist.
- Danach Benutzer- und Repository-Namen nicht mehr ändern, sonst führt der Code ins Leere.

## Privatsphäre

Suchmaschinen werden per `<meta name="robots">` ausgeschlossen. Eine `robots.txt` fehlt
absichtlich: Crawler lesen sie nur im Wurzelverzeichnis der Domain, nicht unter `/gutschein/`.
Das ist kein Zugriffsschutz: Wer die Adresse kennt, kann die Seite öffnen.
