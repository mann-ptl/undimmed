// Opens a page from the dev server in headless Chrome and returns the JSON it posts to /results.
// Set CHROME if the browser isn't on PATH as google-chrome.
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { json } from 'node:stream/consumers'
import { createServer } from 'vite'

export async function collect(path, ...flags) {
  const { promise, resolve, reject } = Promise.withResolvers()
  // As a plugin, so that it comes before Vite's own handlers.
  const inbox = {
    name: 'results',
    configureServer: ({ middlewares }) =>
      void middlewares.use('/results', (request, response) => {
        json(request).then(resolve, reject)
        response.end()
      }),
  }
  const server = await createServer({ server: { port: 0 }, logLevel: 'error', plugins: [inbox] })
  await server.listen()
  const profile = mkdtempSync(join(tmpdir(), 'undimmed-'))
  const url = `http://localhost:${server.httpServer.address().port}${path}`
  const chrome = spawn(process.env.CHROME ?? 'google-chrome', ['--headless=new', '--enable-unsafe-swiftshader', '--no-first-run', `--user-data-dir=${profile}`, ...flags, url], { stdio: 'ignore' })
  chrome.on('error', reject)
  const timer = setTimeout(() => reject(new Error(`${path} sent no results in 30 seconds`)), 30_000)
  try {
    return await promise
  } finally {
    clearTimeout(timer)
    if (chrome.pid && chrome.exitCode === null) {
      chrome.kill()
      await once(chrome, 'exit')
    }
    rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 })
    await server.close()
  }
}
