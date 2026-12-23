// npm run test:browser: starting, stopping, updating and failing over, and choosing on the home page, in headless Chrome.
import assert from 'node:assert/strict'
import test from 'node:test'
import { collect } from './chrome.js'

const read = async (t, ...page) => {
  const results = await collect(...page)
  assert.ok(results.length > 0)
  for (const { name, error } of results) await t.test(name, () => assert.equal(error, undefined))
}

test('the library in a real page', (t) => read(t, '/test/browser.html'))
test('the home page', (t) => read(t, '/test/home.html', '--window-size=1280,900'))
