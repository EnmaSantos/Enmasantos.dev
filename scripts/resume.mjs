// Print the same semantic HTML that visitors see, with its letter-size print styles.
import { chromium } from 'playwright'
import { pathToFileURL } from 'node:url'

const browser = await chromium.launch({ channel: 'chrome' })
try {
  const page = await browser.newPage()
  await page.goto(pathToFileURL('public/resume.html').href)
  await page.pdf({
    path: 'public/Enmanuel_De_Los_Santos_Resume.pdf',
    printBackground: true, preferCSSPageSize: true, tagged: true,
  })
} finally {
  await browser.close()
}
