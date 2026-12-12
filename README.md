# domusvox-website

The website of [DomusVox](https://github.com/motom001/domusvox) at <https://www.domusvox.de>: what DomusVox can do, for whom, and an overview of the online demo.

[Deutsch](README.de.md)

| Address                | What                                                      | Repository                                                         |
| ---------------------- | --------------------------------------------------------- | ------------------------------------------------------------------ |
| `www.domusvox.de`      | this website: start page and demo overview, `/de/` German | this one                                                           |
| `app.domusvox.de`      | the online demo with the demo house, manual at `/help/`   | [domusvox](https://github.com/motom001/domusvox)                   |
| `registry.domusvox.de` | the package catalogue with search and package pages       | [domusvox-registry](https://github.com/motom001/domusvox-registry) |

## How it works

- Plain HTML and CSS, built by `src/build.mjs` without a framework. Every text a person sees is in `src/texts.mjs`, in English and German; a test checks that both have the same texts.
- The look (header that stays at the top, bands, cards, footer) comes from [`@basis-app/ui`](https://github.com/motom001/basis-app) (`tokens.css`, `web.css`). `assets/site.css` only sets the DomusVox colours and what no other site needs.
- Pictures in `assets/img` show only the made-up demo house. Package previews come from the model gallery of the registry.
- No cookies, no tracking, no fonts or scripts from other servers.
- Every push to `main` builds the site and publishes it with GitHub Pages; pull requests only build and test it.

```sh
npm ci
npm run check   # format, tests, build into site/
npx serve site  # or any static server
```

## Licence

Apache-2.0, see [LICENSE](LICENSE).
