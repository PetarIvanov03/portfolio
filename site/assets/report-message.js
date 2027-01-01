/** The apps a report can be about. `open`: it may also go to GitHub, where everybody can read it. */
export const APPS = {
  weather: { repo: 'weather', bg: 'Weather', en: 'Weather', open: true },
  spendings: { repo: 'spendings-list', bg: 'Разходи', en: 'Spendings', open: false },
  wealth: { repo: 'wealth-management', bg: 'Wealth Management', en: 'Wealth Management', open: false },
  ezfit: { repo: 'ezfit', bg: 'EzFit', en: 'EzFit', open: true },
  nbu: { repo: 'nbu-lectures', bg: 'НБУ лекции', en: 'НБУ лекции', open: false },
  srokove: { repo: 'expiry-tracker', bg: 'Срокове', en: 'Срокове', open: false },
  portfolio: { repo: 'portfolio', bg: 'Този сайт', en: 'This site', open: true },
}

const LABELS = {
  bg: { title: 'Проблем в', screen: 'Екран', version: 'Версия', device: 'Устройство', when: 'Кога' },
  en: { title: 'Problem in', screen: 'Screen', version: 'Version', device: 'Device', when: 'When' },
}

/** One line of plain text: no control characters, no long gaps, not longer than `max`. */
export const clean = (value, max = 60) =>
  String(value ?? '').replace(/[\p{Cc}\p{Cf}]/gu, ' ').replace(/\s+/g, ' ').trim().slice(0, max)

/** What the app has put in the address: `?app=weather&v=2.3&s=Search`. Anything unknown is left out. */
export function readAddress(search) {
  const q = new URLSearchParams(search)
  const app = q.get('app') ?? ''
  return { app: Object.hasOwn(APPS, app) ? app : '', version: clean(q.get('v'), 30), screen: clean(q.get('s')) }
}

/** "Android 15 (SM-A546B), Chrome 142, 390×844". Leaves out what the browser no longer says truthfully. */
export function describeDevice({ userAgent = '', touch = 0, platformVersion = '', model = '', width, height }) {
  const ua = userAgent
  let system = ''
  if (/iPhone|iPod/.test(ua)) system = 'iPhone'
  else if (/iPad/.test(ua) || (/Macintosh/.test(ua) && touch > 1)) system = 'iPad'
  else if (/Android/.test(ua)) {
    const said = /Android (\d+)[^;)]*; ([^;)]+?)(?: Build|[;)])/.exec(ua)
    const frozen = !said || said[2] === 'K' // since 2023 Chrome says "Android 10; K" on every phone
    const version = platformVersion.split('.')[0] || (frozen ? '' : said[1])
    const name = model || (frozen ? '' : said[2])
    system = ['Android', version].filter(Boolean).join(' ') + (name ? ` (${clean(name, 30)})` : '')
  } else if (/Windows/.test(ua)) system = 'Windows'
  else if (/Macintosh/.test(ua)) system = 'Mac'
  else if (/Linux/.test(ua)) system = 'Linux'
  const browsers = [
    ['Edge', /Edg(?:A|iOS)?\/(\d+)/], ['Samsung Internet', /SamsungBrowser\/(\d+)/], ['Opera', /OPR\/(\d+)/],
    ['Firefox', /(?:Firefox|FxiOS)\/(\d+)/], ['Chrome', /(?:Chrome|CriOS)\/(\d+)/], ['Safari', /Version\/([\d.]+).*Safari/],
  ]
  const found = browsers.find(([, pattern]) => pattern.test(ua))
  const browser = found ? `${found[0]} ${found[1].exec(ua)[1]}` : ''
  return [system, browser, width && height ? `${width}×${height}` : ''].filter(Boolean).join(', ')
}

/** The rows under "I add this too", and the last lines of the message. */
export function facts(lang, { version, screen, device, when }) {
  const l = LABELS[lang]
  return [[l.screen, screen], [l.version, version], [l.device, device], [l.when, when]].filter(([, value]) => value)
}

export const titleOf = (lang, app) => `${LABELS[lang].title} ${APPS[app][lang]}`

export const buildMessage = (lang, app, what, rows) =>
  [titleOf(lang, app), what.trim(), rows.map(([name, value]) => `${name}: ${value}`).join('\n')].join('\n\n')

/** A new issue with everything filled in, or nothing when the reports of this app are not for everybody. */
export function issueAddress(lang, app, what, rows) {
  if (!APPS[app]?.open) return ''
  const body = [what.trim().slice(0, 4000), rows.map(([name, value]) => `- ${name}: ${value}`).join('\n')].join('\n\n')
  return `https://github.com/PetarIvanov03/${APPS[app].repo}/issues/new?` +
    new URLSearchParams({ title: clean(what, 70) || titleOf(lang, app), body })
}
