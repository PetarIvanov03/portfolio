import { buildMessage, describeDevice, facts, issueAddress, readAddress } from './report-message.js'

const lang = document.documentElement.lang === 'bg' ? 'bg' : 'en'
const SAY = {
  bg: {
    app: 'Избери кое приложение.', what: 'Напиши поне няколко думи какво стана.',
    shared: 'Остава да натиснеш „Изпрати“ в приложението, което избра. Ако текстът липсва до снимката, постави го: вече е копиран.',
    closed: 'Не е изпратено. Всичко, което написа, е още тук.',
    copied: 'Копирано. Отвори Viber, намери Петър и постави текста.', withPicture: ' Снимката добави отделно.',
    byHand: 'Този браузър не позволява копиране. Маркирай текста по-долу и го прати.',
    picture: 'Това не е снимка. Избери друга.',
  },
  en: {
    app: 'Choose the app.', what: 'Write at least a few words about what happened.',
    shared: 'Now press "Send" in the app you chose. If the text is missing next to the picture, paste it: it is already copied.',
    closed: 'Not sent. Everything you wrote is still here.',
    copied: 'Copied. Paste it in a message to Petar.', withPicture: ' Add the picture separately.',
    byHand: 'This browser does not allow copying. Select the text below and send it.',
    picture: 'This is not a picture. Choose another one.',
  },
}[lang]

const $ = (id) => document.getElementById(id)
const form = $('form'), what = $('what'), file = $('file'), status = $('status')
const DRAFT = 'portfolio:report'
const address = readAddress(location.search)
const when = new Intl.DateTimeFormat(lang === 'bg' ? 'bg-BG' : 'en-GB', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date())
let device = describeDevice({ userAgent: navigator.userAgent, touch: navigator.maxTouchPoints, width: screen.width, height: screen.height })
let picture = null

const chosen = () => new FormData(form).get('app') ?? ''
/** Version and screen belong to the app that opened this page, not to another one chosen later. */
const rows = () => facts(lang, { ...(chosen() === address.app ? address : {}), device, when })
const message = () => buildMessage(lang, chosen(), what.value, rows())

function refresh() {
  $('facts').replaceChildren(...rows().flatMap(([name, value]) => {
    const dt = document.createElement('dt'), dd = document.createElement('dd')
    dt.textContent = name; dd.textContent = value
    return [dt, dd]
  }))
  const issue = issueAddress(lang, chosen(), what.value, rows())
  $('github').hidden = !issue
  if (issue) $('issue').href = issue
  $('message').hidden = true
}

function say(text, bad = false) {
  status.textContent = text; status.classList.toggle('bad', bad); status.hidden = !text
  if (text) status.scrollIntoView({ block: 'nearest' })
}

/** Keeps what is typed until the tab is closed. It stays in this browser only. */
function keep() {
  try { sessionStorage.setItem(DRAFT, JSON.stringify({ app: chosen(), what: what.value })) } catch { /* private window */ }
}

function complete() {
  $('app-error').hidden = !!chosen()
  const written = what.value.trim().length > 2
  $('what-error').hidden = written
  what.setAttribute('aria-invalid', String(!written))
  if (!chosen()) form.querySelector('[name=app]').focus()
  else if (!written) what.focus()
  return !!chosen() && written
}

async function copy() {
  try {
    await navigator.clipboard.writeText(message())
    say(SAY.copied + (picture ? SAY.withPicture : ''))
  } catch {
    $('message').textContent = message()
    $('message').hidden = false
    say(SAY.byHand, true)
  }
}

async function send() {
  const data = { text: message() }
  if (picture && navigator.canShare?.({ files: [picture] })) data.files = [picture]
  if (!navigator.share) return copy()
  // Some apps take only the picture, so the text is ready to paste as well. Not awaited: sharing needs the same tap.
  if (data.files) navigator.clipboard?.writeText(data.text).catch(() => {})
  try {
    await navigator.share(data)
    say(SAY.shared)
  } catch (error) {
    if (error.name === 'AbortError') say(SAY.closed, true)
    else await copy()
  }
}

function setPicture(next) {
  if ($('preview').src) URL.revokeObjectURL($('preview').src)
  picture = next
  $('picture').hidden = !next
  $('add').hidden = !!next
  if (next) $('preview').src = URL.createObjectURL(next)
  else { $('preview').removeAttribute('src'); file.value = '' }
}

form.addEventListener('submit', (event) => { event.preventDefault(); if (complete()) void send() })
$('copy').addEventListener('click', () => { if (complete()) void copy() })
form.addEventListener('input', () => {
  if (chosen()) $('app-error').hidden = true
  if (what.value.trim().length > 2) { $('what-error').hidden = true; what.setAttribute('aria-invalid', 'false') }
  say(''); refresh(); keep()
})
file.addEventListener('change', () => {
  const next = file.files?.[0]
  if (!next) return
  if (!next.type.startsWith('image/')) { setPicture(null); return say(SAY.picture, true) }
  setPicture(next)
})
$('remove').addEventListener('click', () => { setPicture(null); file.focus() })

$('app-error').textContent = SAY.app
$('what-error').textContent = SAY.what
let draft = {}
try { draft = JSON.parse(sessionStorage.getItem(DRAFT) ?? '{}') } catch { /* nothing kept */ }
what.value = typeof draft.what === 'string' ? draft.what : ''
const start = address.app || draft.app
for (const radio of form.elements.app) radio.checked = radio.value === start
refresh()
// Newer Chrome tells the phone's real version and model only when asked.
navigator.userAgentData?.getHighEntropyValues?.(['platformVersion', 'model']).then(({ platformVersion, model }) => {
  device = describeDevice({ userAgent: navigator.userAgent, touch: navigator.maxTouchPoints, platformVersion, model, width: screen.width, height: screen.height })
  refresh()
}).catch(() => {})
