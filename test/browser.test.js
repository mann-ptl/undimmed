// npm run test:browser: starting, stopping, updating and failing over, in headless Chrome.
import assert from 'node:assert/strict'
import test from 'node:test'
import { collect } from './chrome.js'

test('the library in a real page', async (t) => {
  const results = await collect('/test/browser.html')
  assert.ok(results.length > 0)
  for (const { name, error } of results) await t.test(name, () => assert.equal(error, undefined))
})
