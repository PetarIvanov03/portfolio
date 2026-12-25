#!/usr/bin/env node
// Checks the pages without a browser: files that are linked exist, pictures have a size and a text, nothing is loaded
// from another site, and the two languages have the same apps, addresses and pictures.   node scripts/check.mjs
import fs from 'node:fs'
import path from 'node:path'

const root = path.resolve(import.meta.dirname, '../site')
const files = fs.readdirSync(root, { recursive: true }).map(String)
const problems = []
const attrs = (tag) => Object.fromEntries([...tag.matchAll(/([\w-]+)="([^"]*)"/g)].map((m) => [m[1], m[2]]))
const pages = {}

for (const file of files.filter((f) => f.endsWith('.html'))) {
  const text = fs.readFileSync(path.join(root, file), 'utf8')
  const tags = [...text.matchAll(/<(a|img|source|link|script)\b[^>]*>/g)].map((m) => [m[1], attrs(m[0])])
  pages[file.replaceAll('\\', '/')] = tags
  const ids = [...text.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])
  if (new Set(ids).size !== ids.length) problems.push(`${file}: an id is used twice`)
  if (!/<html lang="(bg|en)">/.test(text) || !/<title>[^<]+</.test(text)) problems.push(`${file}: no language or title`)
  for (const [name, a] of tags) {
    const address = name === 'source' ? a.srcset : a.src ?? a.href
    if (!address) { if (name !== 'script' && a.id !== 'preview') problems.push(`${file}: <${name}> without an address`); continue }
    if (name === 'img' && (a.alt === undefined || !a.width || !a.height)) problems.push(`${file}: ${address} has no alt or size`)
    if (/^https:/.test(address)) {
      if (name !== 'a' && !['canonical', 'alternate'].includes(a.rel)) problems.push(`${file}: loads ${address} from another site`)
      continue
    }
    const [local, id] = address.replace(/^\/portfolio\//, '/').split(/[?]/)[0].split('#')
    if (address.startsWith('#')) { if (!ids.includes(address.slice(1))) problems.push(`${file}: ${address} is missing`); continue }
    let target = path.join(root, local.startsWith('/') ? '' : path.dirname(file), local)
    if (local.endsWith('/') || local === '') target = path.join(target, 'index.html')
    if (!fs.existsSync(target)) problems.push(`${file}: ${address} does not exist${id ?? ''}`)
  }
}

const same = (one, two, what, pick) => {
  const a = JSON.stringify(pick(pages[one])), b = JSON.stringify(pick(pages[two]))
  if (a !== b) problems.push(`${one} and ${two} differ in ${what}`)
}
const outside = (tags) => tags.filter(([n, a]) => n === 'a' && /^https:/.test(a.href)).map(([, a]) => a.href)
const pictures = (tags) => tags.filter(([n]) => n === 'img' || n === 'source').map(([, a]) => path.basename(a.srcset ?? a.src ?? ''))
for (const [one, two] of [['index.html', 'bg/index.html'], ['report/index.html', 'report/en/index.html']]) {
  same(one, two, 'addresses', outside); same(one, two, 'pictures', pictures)
}
for (const file of files.filter((f) => /\.(webp|png|svg|woff2)$/.test(f))) {
  const size = fs.statSync(path.join(root, file)).size
  if (size > 200 * 1024) problems.push(`${file}: ${Math.round(size / 1024)} KB, the limit is 200`)
}
console.log(problems.length ? problems.join('\n') : `ok: ${Object.keys(pages).length} pages, ${files.length} files`)
process.exit(problems.length ? 1 : 0)
