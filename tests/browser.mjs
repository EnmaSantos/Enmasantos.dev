import assert from 'node:assert/strict'
import { preview } from 'vite'
import { chromium } from 'playwright'

const server = await preview({ preview: { host: '127.0.0.1', port: 4173, strictPort: true } })
let browser
try {
  browser = await chromium.launch({ channel: 'chrome' })
  const page = await browser.newPage({ baseURL: 'http://127.0.0.1:4173', reducedMotion: 'reduce' })
  page.setDefaultTimeout(6000)
  const failures = []
  page.on('pageerror', error => failures.push(error.message))
  page.on('response', r => {
    if (r.url().startsWith('http://127.0.0.1:4173/') && !r.ok()) failures.push(r.url())
  })
  for (const width of [1280, 390, 320]) {
    await page.setViewportSize({ width, height: 844 })
    await page.goto('/')
    await page.locator('h1').waitFor()
    assert.equal(await page.locator('h1').count(), 1)
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width)
    const broken = await page.locator('a[href^="#"]').evaluateAll(links =>
      links.filter(link => !document.getElementById(link.hash.slice(1))).map(link => link.href))
    assert.deepEqual(broken, [])
    console.log('Homepage checked at', width)
  }
  await page.goto('/resume.html')
  const pdf = await page.request.get(await page.locator('a[download]').getAttribute('href')
    .then(href => new URL(href, page.url()).href))
  assert.equal((await pdf.body()).subarray(0, 5).toString(), '%PDF-')
  assert.deepEqual(failures, [])
} finally {
  await browser?.close()
  server.httpServer.close()
}
