<div align="center">

<img src="site/assets/img/icon.svg" width="88" alt="" />

# Portfolio

**Small web apps by Petar Ivanov. Each one answers a single question.**<br />
In English and in Bulgarian, with one page for reporting a problem in any of them.

[![Checks](https://github.com/PetarIvanov03/portfolio/actions/workflows/pages.yml/badge.svg?branch=develop)](https://github.com/PetarIvanov03/portfolio/actions/workflows/pages.yml)

HTML &nbsp;·&nbsp; CSS &nbsp;·&nbsp; one JavaScript module &nbsp;·&nbsp; GitHub Pages

</div>

<br />

> [!NOTE]
> **Open it:** **https://petarivanov03.github.io/portfolio/**, or [in Bulgarian](https://petarivanov03.github.io/portfolio/bg/).

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/home-dark.png" />
    <img src="docs/screenshots/home-light.png" width="250" alt="The first screen: the name, one sentence and the first app" />
  </picture>
  &nbsp;&nbsp;
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/app-dark.png" />
    <img src="docs/screenshots/app-light.png" width="250" alt="One app: its question, two buttons and a picture from its demo" />
  </picture>
  &nbsp;&nbsp;
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/report-dark.png" />
    <img src="docs/screenshots/report-light.png" width="250" alt="Report a problem: which app and what happened" />
  </picture>
</p>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/desktop-dark.png" />
    <img src="docs/screenshots/desktop-light.png" width="780" alt="The first screen on a computer" />
  </picture>
</p>

<p align="center"><sub>Pictures from the demos: made-up data.</sub></p>

## ✨ Highlights

- ❓ **An app is its question:** "Do I need a jacket?", "Where did the money go?". Then a demo and the code.
- 🇧🇬 **Two languages, apart,** each with its own address.
- 🐞 **Report a problem:** the app fills in its name, version and screen. The person writes one sentence, adds a picture and
  sends it with the phone's own sharing, for example in Viber.
- 👀 **Nothing hidden in the message:** everything that is added is shown first.
- 🪶 **Light:** no framework, no cookies, no tracking, nothing loaded from another site.

## 🧱 How it is built

| Layer | Choice |
| :-- | :-- |
| Pages | Plain HTML and CSS in `site/`, no build |
| Report page | One ES module; `navigator.share`, with copying as the second way |
| Font | [Sofia Sans](https://github.com/lettersoup/Sofia-Sans), from this site, under the [Open Font License](site/assets/fonts/LICENSE.txt) |
| Hosting | GitHub Pages, only from `main` |

```mermaid
flowchart LR
  A[An app] -->|name, version, screen in the address| R[Report page]
  R -->|text and picture| S[The phone's sharing]
  S --> V[Viber, mail, ...]
  R -.->|only apps without private data| G[A GitHub issue]
```

<details>
<summary><b>Design decisions</b></summary>
<br />

- **No server for the reports.** Nothing to pay, wake or protect, and no key that could leak. The price: the page cannot know
  whether the message was sent, so it never says so.
- **GitHub only for apps without private data.** An issue in a public repo is read by everybody, and a picture of an expense
  list does not belong there.
- **Two files instead of a translation in JavaScript.** Each language opens at once and is found by search engines.
  `scripts/check.mjs` fails when the two differ in apps, addresses or pictures.

</details>

## 🚀 Run it

```bash
npx serve site               # http://localhost:3000
node --test                  # the report message
node scripts/check.mjs       # links, pictures, both languages
```

An app links to `report/?app=weather&v=2.3&s=Search`. Its name has to be in `APPS` in `site/assets/report-message.js`.

## 🔁 Releases

Work goes from `feature/*` into `develop`, the default branch. A merge of `develop` into `main` publishes the site and gives it a
number by itself, `2026.12.1`, with a page under [Releases](https://github.com/PetarIvanov03/portfolio/releases).
In **Settings → Pages** the source is **GitHub Actions**.

## 📚 Documents

| File | What is in it |
| :-- | :-- |
| [RELEASE_NOTES.md](RELEASE_NOTES.md) | What changed, in Bulgarian |
| [CLAUDE.md](CLAUDE.md) | Rules for working on the code |
| [SECURITY.md](SECURITY.md) | How to report a weakness |

## 📁 Structure

```
site/            everything that is published
  index.html     English          bg/      Bulgarian
  report/        report a problem (Bulgarian)     en/  the same in English
  assets/        site.css, report.js, report-message.js, fonts, pictures
scripts/         check.mjs
test/            tests of the report message
```

---

<div align="center"><sub>Made by <a href="https://github.com/PetarIvanov03">Petar Ivanov</a></sub></div>
