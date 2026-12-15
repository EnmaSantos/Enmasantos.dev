// Optional refresh for the two public portfolio thumbnails. Use clean browser contexts.
import { chromium } from 'playwright'
import { mkdir, writeFile } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'

const dir = 'public/project-media'
await mkdir(dir, { recursive: true })
const browser = await chromium.launch({ channel: 'chrome' })
try {
  for (const name of ['coachlens', 'vibematch']) {
    const page = await browser.newPage({
      viewport: { width: 1240, height: 800 }, reducedMotion: 'reduce',
    })
    page.setDefaultTimeout(15000)
    if (name === 'coachlens') {
      await page.goto(pathToFileURL('public/coachlens-demo/index.html').href)
      await page.locator('#demoRoster').selectOption('900000001')
      await page.locator('#courseGrid').getByText('Cell Biology', { exact: false }).first().waitFor()
    } else {
      await page.goto('https://vibematch.enmasantos.dev/')
      await page.getByRole('heading', {name: /Find the movie you both want to watch/i}).waitFor()
      if (new URL(page.url()).origin !== 'https://vibematch.enmasantos.dev') throw Error('Unexpected host')
    }
    await page.evaluate(() => document.fonts.ready)
    if (name === 'coachlens') {
      await page.locator('#ui-studentName').evaluate(el =>
        window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 90, behavior: 'instant' }))
    }
    const jpg = await page.screenshot({ type: 'jpeg', quality: 86, animations: 'disabled' })
    await writeFile(dir + '/' + name + '.jpg', jpg)
    console.log('Saved', name, jpg.length, 'bytes')
    await page.close()
  }
} finally {
  await browser.close()
}
