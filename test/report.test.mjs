import assert from 'node:assert/strict'
import { test } from 'node:test'
import { APPS, buildMessage, clean, describeDevice, facts, issueAddress, readAddress } from '../site/assets/report-message.js'

test('the address of the page: known app, short plain values', () => {
  assert.deepEqual(readAddress('?app=weather&v=2.3&s=Search'), { app: 'weather', version: '2.3', screen: 'Search' })
  assert.deepEqual(readAddress(''), { app: '', version: '', screen: '' })
  assert.equal(readAddress('?app=constructor').app, '')
  assert.equal(readAddress('?app=weather&s=' + 'a'.repeat(500)).screen.length, 60)
  assert.equal(clean('a\u0000b\n\n c\u202e'), 'a b c')
})

test('the device: real values, and nothing the browser makes up', () => {
  const chrome = 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Mobile Safari/537.36'
  assert.equal(describeDevice({ userAgent: chrome, width: 390, height: 844 }), 'Android, Chrome 142, 390×844')
  assert.equal(describeDevice({ userAgent: chrome, platformVersion: '15.0.0', model: 'SM-A546B' }), 'Android 15 (SM-A546B), Chrome 142')
  assert.equal(describeDevice({ userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.1 Mobile/15E148 Safari/604.1' }), 'iPhone, Safari 26.1')
  assert.equal(describeDevice({ userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Safari/605.1.15', touch: 5 }), 'iPad, Safari 26.0')
  assert.equal(describeDevice({ userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36 Edg/142.0.0.0' }), 'Windows, Edge 142')
  assert.equal(describeDevice({}), '')
})

test('the message: title, words, then only the facts that are known', () => {
  const rows = facts('bg', { version: '2.3', screen: '', device: 'iPhone', when: 'днес' })
  assert.equal(buildMessage('bg', 'spendings', '  Не записва.\n', rows), 'Проблем в Разходи\n\nНе записва.\n\nВерсия: 2.3\nУстройство: iPhone\nКога: днес')
})

test('GitHub is offered only where a public report shows nobody’s money', () => {
  assert.equal(issueAddress('bg', 'spendings', 'x', []), '')
  assert.equal(issueAddress('bg', 'wealth', 'x', []), '')
  assert.equal(issueAddress('bg', 'srokove', 'x', []), '')
  assert.equal(issueAddress('en', '', 'x', []), '')
  const url = new URL(issueAddress('en', 'weather', 'No rain & no sun', [['Version', '2.3']]))
  assert.equal(url.pathname, '/PetarIvanov03/Weather/issues/new')
  assert.equal(url.searchParams.get('title'), 'No rain & no sun')
  assert.equal(url.searchParams.get('body'), 'No rain & no sun\n\n- Version: 2.3')
  assert.ok(Object.values(APPS).every((app) => app.bg && app.en && app.repo))
})
