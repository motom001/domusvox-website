# domusvox-website

Die Webseite von [DomusVox](https://github.com/motom001/domusvox) unter <https://www.domusvox.de>: was DomusVox kann, für wen, und eine Übersicht der Online-Demo.

[English](README.md)

| Adresse                | Was                                                           | Repository                                                         |
| ---------------------- | ------------------------------------------------------------- | ------------------------------------------------------------------ |
| `www.domusvox.de`      | diese Webseite: Startseite und Demo-Übersicht, `/de/` Deutsch | dieses                                                             |
| `app.domusvox.de`      | die Online-Demo mit dem Musterhaus, Handbuch unter `/help/`   | [domusvox](https://github.com/motom001/domusvox)                   |
| `registry.domusvox.de` | der Paketkatalog mit Suche und Paketseiten                    | [domusvox-registry](https://github.com/motom001/domusvox-registry) |

## So funktioniert es

- Reines HTML und CSS, gebaut von `src/build.mjs` ohne Framework. Alle Texte, die man sieht, stehen in `src/texts.mjs`, auf Englisch und Deutsch; ein Test prüft, dass beide dieselben Texte haben.
- Das Aussehen (angeheftete Kopfleiste, Bänder, Karten, Fußzeile) kommt aus [`@basis-app/ui`](https://github.com/motom001/basis-app) (`tokens.css`, `web.css`). `assets/site.css` setzt nur die DomusVox-Farben und was keine andere Seite braucht.
- Bilder in `assets/img` zeigen nur das erfundene Musterhaus. Die Paketvorschauen kommen aus der Modellgalerie der Registry.
- Keine Cookies, kein Tracking, keine Schriften oder Skripte von fremden Servern.
- Jeder Push auf `main` baut die Seite und veröffentlicht sie über GitHub Pages; Pull Requests bauen und testen nur.

## Lizenz

Apache-2.0, siehe [LICENSE](LICENSE).
