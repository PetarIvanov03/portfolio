# Portfolio

One small site: the apps of Petar Ivanov, and the page where people report a problem in any of them.
Priorities: it is understood in ten seconds on a phone, everything on it is true, nothing on it needs care.

Planning documents are kept outside this repo. If they are available in the session, follow them; never copy
personal data here.

## Architecture

- Plain HTML, CSS and one ES module in `site/`. No framework, no build, no packages. Only `site/` is published, at
  `ivanovp.site` (Settings > Pages). The old `petarivanov03.github.io/portfolio` leads there by itself.
- `assets/weather-moved.js`, only on `index.html`: Weather was at `ivanovp.site` until January 2027 and its old icons still
  open it, so they are sent to `weather.ivanovp.site`. For the same reason **this site never gets a manifest**.
- Two languages, apart: `site/index.html` and `site/bg/index.html`, `site/report/index.html` (Bulgarian) and
  `site/report/en/index.html`. A change in one is made in the other; `scripts/check.mjs` compares them.
- Look: black on white, `Sofia Sans`, one flat field in the colour of each app. The tokens are at the top of `site.css`.
- Nothing is loaded from another site, and the pages forbid it themselves (`Content-Security-Policy`).

## The report page

- Address: `report/?app=<app>&v=<version>&s=<screen>`. **The apps link to it, so these names do not change.** The known
  apps are in `APPS` in `report-message.js`; unknown ones and long values are left out.
- It has no server. The person shares the text and the picture with an app of their choice, or copies the text.
  Never say "sent": the page cannot know that.
- Everything that goes into the message is shown first, under "I add this too".
- What is typed is kept in `sessionStorage` under `portfolio:report`, until the tab is closed. Nothing private is
  ever kept there.
- GitHub is offered only for apps without private data (`open` in `APPS`): an issue in a public repo is read by everybody.

## Rules

- The repo is **public**: no keys, no e-mail or phone number, no real amounts or names in pictures.
- Pictures of the apps come only from their demos, at 560 px (1360 px for one that is used on a
  computer, with the class `screen`), WebP, light and dark, each under 200 KB.
- No claims that cannot be checked, no "coming soon".

## Branches

- `main` is what is live and is **the user's only**: never push to it, never open a pull request into it.
- Work on `feature/<name>` from `develop`: commit and push there without asking, once the checks pass. Show what changed
  and ask before opening the pull request into `develop`. The user reviews and merges.
- Never force-push, never use `--no-verify`. `.claude/hooks/guard.mjs` asks or refuses before a risky git command; it is a
  shared copy, not changed here.
- The number of a version (`2026.12.1`) is given by `.github/version.mjs` after a merge into `main`, with a tag and a release.
  Nobody types it, and that file is a copy, the same in all the apps: it is not changed here.

## Ask first

A pull request, a commit outside `feature/*`, the text about the person, a new app on the page, the address of the report page, anything loaded from
another site.

## Checks

`node --test` and `node scripts/check.mjs`. By hand: both languages at 390 and 1280 px, light and dark; the report page with
sharing, with sharing closed, and with copying only.

## Documentation

`README.md` in English, `RELEASE_NOTES.md` in Bulgarian for people who do not program. Both change with the code.

## Working with the user

Reply in Bulgarian, short. Code, comments, commits and documents are in English. Say what was checked and what was not.
