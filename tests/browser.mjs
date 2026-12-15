import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { preview } from 'vite'
import { chromium } from 'playwright'

const server = await preview({ preview: { host: '127.0.0.1', port: 4173, strictPort: true } })
let browser
try {
  browser = await chromium.launch({ channel: 'chrome' })
  const page = await browser.newPage({ baseURL: 'http://127.0.0.1:4173', reducedMotion: 'reduce' })
  page.setDefaultTimeout(8000)
  const failures = []
  page.on('pageerror', error => failures.push(error.stack || error.message))
  page.on('response', response => {
    if (response.url().startsWith('http://127.0.0.1:4173/') && response.status() >= 400) failures.push(response.url())
  })
  const checkWidth = async () => {
    const [viewport, documentWidth] = await page.evaluate(() => [innerWidth, document.documentElement.scrollWidth])
    assert.equal(documentWidth, viewport, page.url() + ' overflows at ' + viewport)
  }
  for (const width of [1280, 820, 390, 320]) {
    await page.setViewportSize({ width, height: 844 })
    await page.goto('/')
    await page.locator('h1').waitFor()
    assert.equal(await page.locator('h1').count(), 1)
    await checkWidth()
    await page.locator('.portrait img').evaluate(element => element.decode())
    assert.ok(await page.getByText('1,500+ students', { exact: true }).isVisible())
    const broken = await page.locator('a[href^="#"],a[href^="/#"]').evaluateAll(links =>
      links.filter(link => !document.getElementById(link.hash.slice(1))).map(link => link.href))
    assert.deepEqual(broken, [])
    if (width < 900) {
      const menu = page.getByRole('button', { name: 'Open menu' })
      await menu.click()
      await page.locator('nav').getByText('Contact').click()
      assert.equal(new URL(page.url()).hash, '#contact')
      assert.ok(await menu.isVisible())
    }
    console.log('Homepage checked at', width)
  }
  for (const slug of ['coachlens', 'vitalityvista', 'f1', 'vibematch']) {
    await page.goto('/work/' + slug + '/')
    await page.locator('h1').waitFor()
    await checkWidth()
    assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'),
      'https://enmasantos.dev/work/' + slug + '/')
    await page.locator('.study-head img').evaluateAll(images => Promise.all(images.map(image => image.decode())))
  }
  const trigger = page.getByRole('button', { name: 'Enlarge Preferences' })
  await trigger.press('Enter')
  const dialog = page.getByRole('dialog')
  await dialog.waitFor()
  for (let i = 0; i < 5; i++) {
    await page.keyboard.press('Tab')
    // Some Chrome versions stop on the address bar before returning to a dialog.
    assert.ok(await page.evaluate(() => document.activeElement === document.body ||
      !!document.activeElement.closest('dialog')))
  }
  await dialog.locator('.dismiss').focus()
  await page.keyboard.press('ArrowLeft')
  assert.match(await dialog.innerText(), /4 \/ 4/)
  await page.keyboard.press('ArrowRight')
  assert.match(await dialog.innerText(), /1 \/ 4/)
  await page.keyboard.press('Escape')
  await dialog.waitFor({ state: 'hidden' })
  assert.ok(await trigger.evaluate(el => el === document.activeElement))
  console.log('Case studies and keyboard navigation passed')

  await page.goto('/')
  const downloadPath = await page.locator('a[download]').getAttribute('href')
  await page.goto('/resume.html')
  await checkWidth()
  const href = await page.locator('a[download]').getAttribute('href')
  const pdfURL = new URL(href, page.url())
  assert.equal(pdfURL.pathname, downloadPath)
  assert.equal(await page.locator('object[type="application/pdf"]').getAttribute('data'), href)
  assert.equal(await page.getByRole('link', { name: 'Open PDF', exact: true }).getAttribute('href'), href)
  const pdf = await page.request.get(pdfURL.href)
  assert.equal(pdf.headers()['content-type'], 'application/pdf')
  const bytes = await pdf.body()
  assert.equal(bytes.subarray(0, 5).toString(), '%PDF-')
  assert.ok(bytes.equals(await readFile('public/Enmanuel_De_Los_Santos_Resume.pdf')))
  await page.goto('/coachlens-demo/')
  await page.locator('#demoRoster').selectOption('900000001')
  await page.locator('#courseGrid').getByText('Cell Biology', { exact: false }).first().waitFor()
  assert.equal(await page.locator('#demoRoster option').count(), 21)
  console.log('Résumé and CoachLens sample student passed')

  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/f1-2026/')
  await page.locator('#chart-constructor_cumulative .main-svg').first().waitFor()
  assert.doesNotMatch(await page.title(), /NYTKM/)
  await checkWidth()
  await page.getByLabel('Go to report section').selectOption('#rankings')
  assert.equal(new URL(page.url()).hash, '#rankings')
  for (const tab of ['q2-drv', 'q3-cons', 'q4-sun', 'q5-grid', 'q1-team', 'q4-sun']) {
    await page.locator('#tab-' + tab).click()
    const panel = page.locator('[role="tabpanel"][aria-labelledby="tab-' + tab + '"]')
    await panel.locator('.main-svg').first().waitFor()
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => resolve())))
    assert.deepEqual(failures, [], 'Browser error after selecting ' + tab + '\n' + failures.join('\n'))
  }
  console.log('F1 ranking tabs passed')
  assert.ok(await page.locator('#wrap-team-select').isHidden())
  await page.locator('#btn-mode-team').click()
  assert.ok(await page.locator('#wrap-driver-select').isHidden())
  assert.ok(await page.locator('#wrap-team-select').isVisible())
  await page.locator('#chart-explorer-heading').getByText(/Scoring Trajectory/).waitFor()
  const legend = page.locator('#season-overview .plot-legend button').first()
  await legend.click()
  assert.equal(await legend.getAttribute('aria-pressed'), 'false')
  await legend.click()
  assert.equal(await legend.getAttribute('aria-pressed'), 'true')
  for (const width of [390, 1280, 320]) {
    await page.setViewportSize({ width, height: 844 })
    await page.waitForFunction(() => Array.from(document.querySelectorAll('.chart-box')).every(box => {
      if (!box.clientWidth || box.closest("[hidden]")) return true
      const plot = box.querySelector('.js-plotly-plot')
      const svg = plot?.querySelector('.main-svg')
      return svg && Math.abs(svg.getBoundingClientRect().width - plot.clientWidth) <= 1
    })).catch(async error => {
      console.error(await page.locator('.chart-box').evaluateAll(boxes => boxes.map(box => [
        box.querySelector('.plot-heading')?.id, box.clientWidth, box.querySelector('.js-plotly-plot')?.clientWidth,
        box.querySelector('.main-svg')?.getBoundingClientRect().width, !!box.closest('[hidden]'),
      ])))
      throw error
    })
    await checkWidth()
    console.log('F1 chart widths verified at', width)
  }
  assert.deepEqual(failures, [])
} finally {
  await browser?.close()
  server.httpServer.close()
}
