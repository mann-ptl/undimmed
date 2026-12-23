// A shader's settings in an address: people share these, and what they hold ends up in copied code.
import assert from 'node:assert/strict'
import test from 'node:test'
import { changed, defaults, fromAddress, table, toAddress } from '../src/site/lib/settings.ts'

const entry = { colors: ['#070d12', '#ff9d45'], colorNames: ['night', 'lamp'], params: { spread: [0.15, 0.05, 0.4], sway: [0.22, 0, 0.6] }, grain: 0.45 }
const read = (query) => fromAddress(entry, new URLSearchParams(query))

test('untouched settings leave the address and the code empty', () => {
  assert.deepEqual(changed(entry, defaults(entry)), [])
  assert.deepEqual(toAddress(entry, defaults(entry)), {})
  assert.deepEqual(read(''), defaults(entry))
})

test('every setting survives the trip through an address', () => {
  const tuning = { colors: ['#00ff00', '#ff9d45'], values: { spread: 0.3, sway: 0, speed: 2.5, grain: 0 }, renderer: 'cpu' }
  const query = new URLSearchParams(toAddress(entry, tuning)).toString()
  assert.equal(query, 'colors=00ff00-ff9d45&spread=0.3&sway=0&speed=2.5&grain=0&renderer=cpu')
  assert.deepEqual(read(query), tuning)
})

test('anything that is not a real color or an in-range number is ignored', () => {
  for (const query of [
    'spread=99', 'spread=-1', 'spread=abc', 'spread=', 'spread=NaN', 'speed=1e9', 'speed=Infinity', 'grain=1.01',
    'colors=00ff00', 'colors=00ff00-ff9d45-ffffff', 'colors=red-blue', 'colors=00ff00-%22%3E%3Cscript%3E', 'colors=0f0-fff',
    'renderer=evil', 'renderer=webgl', 'unknown=1', '__proto__=1',
  ]) assert.deepEqual(read(query), defaults(entry), query)
})

test('the table lists every setting once', () => {
  assert.deepEqual(table(entry).map((row) => row.name), ['colors', 'spread', 'sway', 'speed', 'grain', 'interactive', 'paused', 'renderer', 'onStats'])
})
